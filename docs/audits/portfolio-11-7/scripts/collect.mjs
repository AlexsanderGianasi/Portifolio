/* global process, performance, window, PerformanceObserver, URL, setTimeout, console, Buffer, fetch */
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { tmpdir, platform, release, cpus } from 'node:os'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'

export const routes = {
  home: '/', journey: '/sobre/trajetoria/', services: '/servicos/', contact: '/contato/',
  projects: '/projetos/', hard: '/habilidades/', soft: '/habilidades/soft-skills/',
  hs: '/projetos/hs-imas/', odonto: '/projects/odontoflow/', bella: '/projects/padaria/',
  journeyEN: '/en/about/journey/',
}
export const data = new URL('../data/', import.meta.url)
const evidence = new URL('../evidence/', import.meta.url)
const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const channel = process.env.PLAYWRIGHT_CHANNEL ?? 'msedge'
const historical = new URL('../../portfolio-11/evidences/lighthouse/home.json', import.meta.url)
export const save = (name, value) => writeFile(new URL(name, data), JSON.stringify(value, null, 2) + '\n')
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const audits = ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index']
const throttle = { rttMs: 150, throughputKbps: 1600, cpuSlowdownMultiplier: 4, requestLatencyMs: 150, downloadThroughputKbps: 1600, uploadThroughputKbps: 800 }
const screen = { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false }

function observe() {
  const types = ['paint', 'largest-contentful-paint', 'longtask', 'long-animation-frame', 'event', 'layout-shift', 'mark']
  const entries = {}
  const observers = []
  for (const type of types.filter(type => PerformanceObserver.supportedEntryTypes.includes(type))) {
    const serialize = entry => {
      const result = entry.toJSON()
      if (type === 'largest-contentful-paint') {
        result.node = entry.element && { tag: entry.element.tagName, id: entry.element.id, classes: entry.element.className, naturalWidth: entry.element.naturalWidth, naturalHeight: entry.element.naturalHeight }
      }
      if (type === 'long-animation-frame') result.scripts = entry.scripts.map(script => script.toJSON())
      return result
    }
    entries[type] = []
    const receive = records => entries[type].push(...records.map(serialize))
    const observer = new PerformanceObserver(list => receive(list.getEntries()))
    observer.observe({ type, buffered: true, durationThreshold: 16 })
    observers.push(() => receive(observer.takeRecords()))
  }
  window.portfolioStartupTiming = true
  performance.setResourceTimingBufferSize(500)
  window.readAudit = () => {
    observers.forEach(flush => flush())
    return { entries, resources: performance.getEntriesByType('resource').map(entry => entry.toJSON()),
      navigation: performance.getEntriesByType('navigation')[0]?.toJSON(), elapsed: performance.now() }
  }
}

async function identify(keys) {
  const dist = process.env.AUDIT_DIST ?? 'dist'
  const assets = (await readdir(join(dist, 'assets'))).sort()
  const html = {}
  for (const key of keys) {
    const path = routes[key]
    const response = await fetch(origin + path)
    if (!response.ok) throw new Error(String(response.status) + ' ' + path)
    const served = Buffer.from(await response.arrayBuffer())
    const local = await readFile(join(dist, path.slice(1) + 'index.html'))
    if (sha(served) !== sha(local)) throw new Error('Preview differs from dist at ' + path)
    html[key] = sha(local)
  }
  return { assets: sha(assets.join('\n')), html }
}

async function lighthouse(phase, cases, count, identity) {
  const folder = process.env.AUDIT_TOOLS ?? join(tmpdir(), 'portfolio-11-tools/node_modules')
  const external = path => import(pathToFileURL(join(folder, path)).href)
  const { default: report } = await external('lighthouse/core/index.js')
  const { launch } = await external('chrome-launcher/dist/index.js')
  const history = JSON.parse(await readFile(historical, 'utf8')).configSettings
  const chromePath = process.env.AUDIT_CHROME ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  const samples = []
  const profiles = (process.env.AUDIT_PROFILES ?? (phase === 'before' ? 'simulate,devtools,11.0' : 'simulate')).split(',')
  for (let index = 1; index <= count; index++) {
    for (const key of cases) {
      for (const profile of profiles) {
        const chromeFlags = ['--headless=new', '--no-first-run', '--disable-extensions']
        if (profile === 'swiftshader') chromeFlags.push('--use-angle=swiftshader')
        const browser = await launch({ chromePath, chromeFlags })
        const label = [phase, key, profile, index].join('-')
        try {
          const options = profile === '11.0'
            ? { throttlingMethod: history.throttlingMethod, throttling: history.throttling, screenEmulation: history.screenEmulation }
            : { throttlingMethod: profile === 'swiftshader' ? 'simulate' : profile,
              throttling: throttle, screenEmulation: screen, onlyCategories: ['performance'] }
          const { lhr, artifacts } = await report(origin + routes[key], { ...options, port: browser.port, logLevel: 'error', output: 'json' })
          const sample = { key, profile, index, identity, score: lhr.categories.performance?.score * 100,
            ...Object.fromEntries(audits.map(id => [id, lhr.audits[id]?.numericValue ?? null])),
            error: lhr.runtimeError, report: label + '.json.gz', chromeFlags }
          samples.push(sample)
          await writeFile(new URL('lighthouse/' + sample.report, evidence), gzipSync(JSON.stringify(lhr)))
          if (index === 1 && ['services', 'home', 'journey'].includes(key)
            && ['simulate', 'swiftshader'].includes(profile) && artifacts.Trace) {
            await writeFile(new URL('traces/' + label + '-trace.json.gz', evidence), gzipSync(JSON.stringify(artifacts.Trace)))
          }
          console.log(label, sample.score, sample['total-blocking-time'])
        } catch (error) {
          samples.push({ key, profile, index, error: String(error) })
          console.log(label, String(error))
        } finally {
          await browser.kill()
          await save('lighthouse-' + phase + '.json', samples)
        }
      }
    }
  }
}

async function cdp(phase, keys, count, identity) {
  const browser = await chromium.launch({ channel })
  const browserSession = await browser.newBrowserCDPSession()
  const { gpu } = await browserSession.send('SystemInfo.getInfo')
  const samples = []
  const environment = { browser: browser.version(), channel, headless: true, gpu: gpu.auxAttributes, platform: platform(), release: release(), cpu: cpus()[0].model }
  try {
    for (let index = 1; index <= count; index++) {
      for (const key of keys) {
        if (index > 3 && !['home', 'journey', 'services', 'bella'].includes(key)) continue
        const profiles = ['direct', 'unlimited']
        for (const profile of profiles) {
          if (profile === 'unlimited' && (index > 3 || !['home', 'journey', 'services', 'contact'].includes(key))) continue
          const label = [phase, key, profile, index].join('-')
          const context = await browser.newContext({ viewport: { width: screen.width, height: screen.height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: key.endsWith('EN') ? 'light' : 'dark' })
          try {
            await context.addInitScript(observe)
            const page = await context.newPage()
            const session = await context.newCDPSession(page)
            const errors = []
            const requests = new Map()
            page.on('pageerror', error => errors.push(String(error)))
            page.on('console', message => {
              if (message.type() === 'error') errors.push(message.text())
            })
            await session.send('Network.enable')
            await session.send('Network.setCacheDisabled', { cacheDisabled: true })
            await session.send('Performance.enable')
            session.on('Network.requestWillBeSent', message => requests.set(message.requestId, {
              url: message.request.url, type: message.type, timestamp: message.timestamp, priority: message.request.initialPriority, initiator: message.initiator.type,
            }))
            session.on('Network.resourceChangedPriority', message => {
              const item = requests.get(message.requestId)
              if (item) item.finalPriority = message.newPriority
            })
            session.on('Network.loadingFinished', message => {
              const item = requests.get(message.requestId)
              if (item) Object.assign(item, { end: message.timestamp, bytes: message.encodedDataLength })
            })
            if (profile === 'direct') {
              await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
              await session.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 100000 })
            }
            const trace = index === 1 && profile === 'direct' && ['home', 'journey', 'services'].includes(key)
            const finished = trace ? new Promise(resolve => session.once('Tracing.tracingComplete', resolve)) : null
            if (trace) await session.send('Tracing.start', { categories: 'devtools.timeline,v8,blink.user_timing,loading,disabled-by-default-devtools.timeline,disabled-by-default-v8.cpu_profiler', transferMode: 'ReturnAsStream' })
            await page.goto(origin + routes[key], { waitUntil: 'commit' })
            // Preserve a parallel historical cutoff without truncating the fixed window.
            const historicalWindow = page.waitForLoadState('load').then(async () => {
              await delay(950)
              const timing = await page.evaluate(() => ({ elapsed: performance.now() }))
              const { metrics } = await session.send('Performance.getMetrics')
              return { ...timing, taskMs: metrics.find(metric => metric.name === 'TaskDuration').value * 1000 }
            })
            await page.evaluate(async () => {
              await new Promise(resolve => setTimeout(resolve, Math.max(0, 8000 - performance.now())))
            })
            const startup = await page.evaluate(() => window.readAudit())
            let interaction = null
            if (['home', 'journey', 'services', 'contact'].includes(key)) {
              await page.locator('.menu-toggle').tap()
              interaction = { menuOpen: await page.locator('#main-nav').getAttribute('data-open') }
              await page.keyboard.press('Escape')
              await delay(1200)
            }
            const complete = await page.evaluate(() => window.readAudit())
            const historical = await historicalWindow
            const sample = { key, profile, index, startup, complete, historical, requests: [...requests.values()], errors, interaction }
            if (trace) {
              await session.send('Tracing.end')
              const { stream } = await finished
              const chunks = []
              for (;;) {
                const result = await session.send('IO.read', { handle: stream })
                chunks.push(Buffer.from(result.data, result.base64Encoded ? 'base64' : 'utf8'))
                if (result.eof) break
              }
              await session.send('IO.close', { handle: stream })
              await writeFile(new URL('traces/' + label + '-trace.json.gz', evidence), gzipSync(Buffer.concat(chunks)))
            }
            samples.push(sample)
            console.log(label, startup.entries['largest-contentful-paint']?.at(-1)?.startTime, errors.length)
          } catch (error) {
            samples.push({ key, profile, index, error: String(error) })
            console.log(label, String(error))
          } finally {
            await context.close()
            await save('cdp-' + phase + '.json', { environment, identity, samples })
          }
        }
      }
    }
  } finally {
    await browser.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , mode, phase, count = '3', selection = 'home,journey,services,contact'] = process.argv
  const keys = selection.split(',')
  if (mode === 'cdp' && phase === 'after') {
    // Keep the timing series isolated from the preceding browser stress runs.
    for (let check = 0; check < 180; check++) {
      const heap = await readFile(new URL('heap-analysis.json', data), 'utf8').catch(() => '{}')
      let finished = false
      try { finished = Boolean(JSON.parse(heap).flows?.navigation) } catch { /* write in progress */ }
      if (finished) break
      if (check === 179) throw new Error('The diagnostic heap run has not finished.')
      await delay(3000)
    }
  }
  const identity = await identify(keys)
  if (!['before', 'after', 'before-extra', 'gpu'].includes(phase) || !['cdp', 'lighthouse'].includes(mode)) {
    throw new Error('Expected cdp or lighthouse, then before, after, before-extra or gpu')
  }
  await mkdir(evidence, { recursive: true })
  await (mode === 'cdp' ? cdp : lighthouse)(phase, keys, Number(count), identity)
}




