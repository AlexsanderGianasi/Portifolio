/* global document, window, performance, PerformanceObserver, MutationObserver, WebGL2RenderingContext, HTMLCanvasElement, setTimeout, requestAnimationFrame, console, process, fetch */
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'

const [, , phase, mode] = process.argv
const folder = 'docs/audits/portfolio-11-3'
const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4593'
const channel = process.env.PLAYWRIGHT_CHANNEL ?? 'msedge'
const routes = {
  home: '/', journey: '/sobre/trajetoria/', projects: '/projetos/',
  hard: '/habilidades/', soft: '/habilidades/soft-skills/', services: '/servicos/',
  contact: '/contato/', hs: '/projetos/hs-imas/',
  odonto: '/projects/odontoflow/', bella: '/projects/padaria/',
  journeyEN: '/en/about/journey/', servicesEN: '/en/services/',
}
const primary = ['journey', 'projects', 'services', 'bella']
const profiles = {
  A: { width: 1440, height: 900, dpr: 1, cpu: 1 },
  B: { width: 390, height: 844, dpr: 2, cpu: 4, down: 200000, up: 100000, latency: 150 },
  C: { width: 360, height: 640, dpr: 2, cpu: 6, down: 87500, up: 43750, latency: 250 },
  D: { width: 1440, height: 900, dpr: 1, cpu: 1, reduced: true },
}
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
const file = name => join(folder, 'data', name)
const readJson = async path => {
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return null
  }
}
const save = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + '\n')

function observe() {
  const metrics = { fcp: null, lcp: null, cls: 0, longTasks: [], events: [] }
  window.auditMetrics = metrics
  let windowStart = 0
  let lastShift = 0
  let windowSum = 0
  const callbacks = {
    paint: entry => { if (entry.name === 'first-contentful-paint') metrics.fcp = entry.startTime },
    'largest-contentful-paint': entry => {
      metrics.lcp = entry.startTime
      metrics.lcpElement = entry.element?.tagName
    },
    'layout-shift': entry => {
      if (entry.hadRecentInput) return
      const time = entry.startTime
      if (time - lastShift > 1000 || time - windowStart > 5000) {
        windowStart = time
        windowSum = 0
      }
      windowSum += entry.value
      lastShift = time
      metrics.cls = Math.max(metrics.cls, windowSum)
    },
    longtask: entry => metrics.longTasks.push([entry.startTime, entry.duration]),
    event: entry => {
      if (entry.interactionId) metrics.events.push([entry.name, entry.duration, entry.processingStart - entry.startTime])
    },
  }
  for (const [type, receive] of Object.entries(callbacks)) {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue
    new PerformanceObserver(list => list.getEntries().forEach(receive)).observe({ type, buffered: true, durationThreshold: 16 })
  }
}

async function pageFor(browser, profile, light = false) {
  const { width, height, dpr, cpu, down, up, latency, reduced } = profile
  const context = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: dpr, isMobile: width < 500,
    hasTouch: width < 500, colorScheme: light ? 'light' : 'dark',
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  await context.addInitScript(observe)
  const page = await context.newPage()
  const session = await context.newCDPSession(page)
  await session.send('Network.enable')
  await session.send('Network.setCacheDisabled', { cacheDisabled: true })
  if (down) await session.send('Network.emulateNetworkConditions', {
    offline: false, latency, downloadThroughput: down, uploadThroughput: up, connectionType: 'cellular3g',
  })
  await session.send('Emulation.setCPUThrottlingRate', { rate: cpu })
  await session.send('Performance.enable')
  return { context, page, session }
}

async function goto(page, key) {
  await page.goto(origin + routes[key], { waitUntil: 'load', timeout: 75_000 })
  await delay(950)
}

async function navigation(browser) {
  const path = file(`performance-${phase}.json`)
  const data = await readJson(path) ?? { browser: browser.version(), profiles, samples: {} }
  const selection = {
    A: Object.keys(routes).filter(key => !key.endsWith('EN')),
    B: Object.keys(routes),
    C: ['journey', 'services', 'bella'],
    D: ['journey', 'home'],
  }
  for (const profile of ['B', 'A', 'C', 'D']) {
    for (const route of selection[profile]) {
      const key = `${profile}/${route}`
      const runs = profile === 'B' && primary.includes(route) ? 5 : 3
      const samples = data.samples[key] ??= []
      for (let index = samples.length; index < runs; index++) {
        const { context, page, session } = await pageFor(browser, profiles[profile], route.endsWith('EN'))
        try {
          await goto(page, route)
          const timings = await page.evaluate(() => {
            const [nav] = performance.getEntriesByType('navigation')
            const resources = performance.getEntriesByType('resource').map(entry => ({
              path: entry.name.replace(window.location.origin, ''),
              type: entry.initiatorType,
              encoded: entry.encodedBodySize, decoded: entry.decodedBodySize, transfer: entry.transferSize,
            }))
            return { ...window.auditMetrics, ttfb: nav.responseStart, load: nav.loadEventEnd, html: nav.transferSize, resources }
          })
          const { metrics } = await session.send('Performance.getMetrics')
          samples.push({ ...timings, cdp: Object.fromEntries(metrics.map(item => [item.name, item.value])) })
        } catch (error) {
          samples.push({ error: String(error) })
        } finally {
          await context.close()
        }
        await save(path, data)
      }
      console.log(key, samples.map(sample => Math.round(sample.lcp ?? 0)))
    }
  }
}

async function lighthouse() {
  const toolsPath = process.env.AUDIT_TOOLS ?? join(tmpdir(), 'portfolio-11-tools/node_modules')
  const module = path => import(pathToFileURL(join(toolsPath, path)).href)
  const { default: report } = await module('lighthouse/core/index.js')
  const { launch } = await module('chrome-launcher/dist/index.js')
  const chromePath = process.env.AUDIT_CHROME ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  const path = file(`lighthouse-${phase}.json`)
  const target = join(folder, 'evidence', 'lighthouse', phase)
  await mkdir(target, { recursive: true })
  const data = await readJson(path) ?? {}
  const audits = ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift',
    'speed-index', 'server-response-time', 'bootup-time', 'mainthread-work-breakdown']
  for (const route of Object.keys(routes).filter(key => !key.endsWith('EN'))) {
    const runs = primary.includes(route) ? 5 : 3
    const samples = data[route] ??= []
    for (let index = samples.length; index < runs; index++) {
      const browser = await launch({ chromePath, chromeFlags: ['--headless=new', '--no-first-run', '--disable-extensions'] })
      try {
        const { lhr } = await report(origin + routes[route], {
          port: browser.port, logLevel: 'error', onlyCategories: ['performance'], output: 'json',
          screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
          throttlingMethod: 'simulate', throttling: {
            rttMs: 150, throughputKbps: 1600, cpuSlowdownMultiplier: 4,
            requestLatencyMs: 150, downloadThroughputKbps: 1600, uploadThroughputKbps: 800,
          },
        })
        const score = lhr.categories.performance.score
        samples.push({ score: score === null ? null : score * 100, lhrVersion: lhr.lighthouseVersion,
          settings: lhr.configSettings, error: lhr.runtimeError, warnings: lhr.runWarnings,
          ...Object.fromEntries(audits.map(id => [id, lhr.audits[id]?.numericValue ?? null])),
        })
        await writeFile(join(target, `${route}-${index + 1}.json.gz`), gzipSync(JSON.stringify(lhr)))
      } catch (error) {
        samples.push({ error: String(error) })
      } finally {
        await browser.kill()
      }
      await save(path, data)
    }
    console.log(route, samples.map(sample => sample.score ?? sample.error?.toString()))
  }
}

async function visual(browser) {
  const target = join(folder, 'evidence', phase)
  await mkdir(target, { recursive: true })
  const scenarios = [
    ['home', 1440, 900], ['journey', 1440, 900], ['projects', 1440, 900], ['services', 1440, 900],
    ['hard', 1024, 768, true], ['soft', 820, 1180], ['contact', 390, 844],
    ['hs', 1440, 900, true], ['odonto', 390, 844, true], ['bella', 390, 844, true],
    ['home', 390, 844, true], ['servicesEN', 820, 1180, true],
  ]
  for (const [route, width, height, light] of scenarios) {
    const { context, page } = await pageFor(browser, { ...profiles.D, width, height }, light)
    try {
      await goto(page, route)
      await page.screenshot({ path: join(target, `${route}-${width}.jpg`), type: 'jpeg', quality: 86 })
    } finally {
      await context.close()
    }
  }
}

async function detailVisuals(browser) {
  const target = join(folder, 'evidence', phase)
  const capture = (page, name) => page.screenshot({ path: join(target, name + '.jpg'), type: 'jpeg', quality: 86 })
  const scenarios = [
    ['bella', { ...profiles.D, width: 390, height: 844 }, async page => {
      await page.getByRole('status').filter({ hasText: 'Preparando delícias' }).waitFor({ state: 'hidden' })
      await capture(page, 'bella-loaded-390')
    }],
    ['home', profiles.D, async page => {
      await page.getByRole('button', { name: 'Assistente do portfólio', exact: true }).press('Enter')
      await capture(page, 'mascot-open-1440')
    }],
    ['projects', { ...profiles.D, width: 820, height: 1180 }, async page => {
      await page.locator('[data-showcase-slug="bella-massa"] .showcase-front [aria-haspopup="dialog"]').press('Enter')
      const dialog = page.getByRole('dialog', { name: 'Bella Massa', exact: true })
      await dialog.getByRole('heading', { level: 1 }).waitFor()
      await capture(page, 'project-open-820')
      await dialog.locator('.case-gallery .gallery-thumbnail').first().press('Enter')
      await page.getByRole('dialog', { name: 'Explore a experiência' }).waitFor()
      await capture(page, 'gallery-open-820')
    }],
    ['journey', profiles.A, async page => {
      const stage = page.locator('[data-journey-stage]')
      await page.mouse.move(700, 720)
      await page.mouse.wheel(0, 250)
      await stage.locator('[data-journey-visible]').nth(1).waitFor({ state: 'attached' })
      await delay(600)
      await capture(page, 'journey-forward-1440')
      await delay(1650)
      await page.mouse.wheel(0, -250)
      await stage.locator('[data-journey-visible]').nth(1).waitFor({ state: 'attached' })
      await delay(600)
      await capture(page, 'journey-reverse-1440')
    }],
  ]
  const results = []
  for (const [route, profile, scenario] of scenarios) {
    const { context, page } = await pageFor(browser, profile)
    try {
      page.setDefaultTimeout(6000)
      await goto(page, route)
      await scenario(page)
      results.push({ route, completed: true })
    } catch (error) {
      results.push({ route, error: String(error) })
    } finally {
      await context.close()
    }
  }
  await save(file(`visual-states-${phase}.json`), results)
}

async function inventory() {
  const list = await readdir('dist', { recursive: true, withFileTypes: true })
  const assets = []
  for (const entry of list.filter(entry => entry.isFile())) {
    const path = join(entry.parentPath, entry.name)
    const source = await readFile(path)
    const compress = /\.(html|css|js|svg|json)$/.test(path)
    assets.push({ path: path.replaceAll('\\', '/'), raw: source.length, gzip: compress ? gzipSync(source).length : null })
  }
  assets.sort((left, right) => right.raw - left.raw)
  await save(file(`inventory-${phase}.json`), assets)
}

async function smoke() {
  const files = await readdir('dist', { recursive: true, withFileTypes: true })
  const paths = files.filter(entry => entry.isFile() && entry.name.endsWith('.html') && !entry.parentPath.includes('_next'))
    .map(entry => '/' + join(entry.parentPath, entry.name).replaceAll('\\', '/').slice(5).replace(/index\.html$/, ''))
  const missing = ['/auditoria-11-3-ausente/', '/en/audit-11-3-missing/']
  const results = []
  for (const path of [...paths, ...missing]) {
    const response = await fetch(origin + path, { headers: { accept: 'text/html' } })
    const html = await response.text()
    const expected = missing.includes(path) ? [404] : path.endsWith('/404.html') ? [200, 404] : [200]
    const type = response.headers.get('content-type')
    results.push({ path, status: response.status, type, passed: expected.includes(response.status) && type?.includes('text/html') && /<h1[ >]/.test(html) })
  }
  await save(file(`routes-${phase}.json`), results)
  console.log(results.length, results.filter(result => !result.passed))
  if (results.some(result => !result.passed)) process.exitCode = 1
}

async function trace(browser) {
  const target = join(folder, 'evidence', 'traces')
  await mkdir(target, { recursive: true })
  const browserSession = await browser.newBrowserCDPSession()
  const { gpu } = await browserSession.send('SystemInfo.getInfo')
  const path = file(`trace-${phase}.json`)
  const results = await readJson(path) ?? { gpu, runs: [] }
  const scenarios = [
    ['journey', 'normal'], ['journey', 'without-webgl'], ['journey', 'without-filters'],
    ['journey', 'reduced'], ['services', 'normal'], ['services', 'without-filters'],
    ['home', 'normal'], ['home', 'without-ambient'],
    ['journey', 'coarse'],
  ]
  for (const [route, variant] of scenarios) {
    if (results.runs.some(run => run.route === route && run.variant === variant)) continue
    const viewport = variant === 'coarse' ? { ...profiles.A, width: 390, height: 844, dpr: 2 } : profiles.A
    const { context, page, session } = await pageFor(browser, { ...viewport, cpu: 4, reduced: variant === 'reduced' })
    try {
      await context.addInitScript(disableWebGL => {
        const original = WebGL2RenderingContext.prototype.drawArrays
        window.auditDraws = 0
        WebGL2RenderingContext.prototype.drawArrays = function (...args) {
          window.auditDraws++
          return original.apply(this, args)
        }
        if (!disableWebGL) return
        const getContext = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type === 'webgl2' ? null : getContext.call(this, type, ...args)
        }
      }, variant === 'without-webgl')
      await session.send('Tracing.start', {
        categories: 'devtools.timeline,disabled-by-default-devtools.timeline,v8,blink.user_timing,cc',
        transferMode: 'ReturnAsStream',
      })
      await goto(page, route)
      if (variant === 'without-filters') await page.addStyleTag({ content: '* { filter: none !important; backdrop-filter: none !important; }' })
      if (variant === 'without-ambient') await page.addStyleTag({ content: '[data-ambient], [data-ambient] * { animation-play-state: paused !important; }' })
      const observed = await page.evaluate(async () => {
        const intervals = []
        const start = performance.now()
        const count = window.auditDraws
        let previous
        await new Promise(resolve => {
          function tick(now) {
            if (previous !== undefined) intervals.push(now - previous)
            previous = now
            if (now - start >= 1600) resolve()
            else requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        })
        return { intervals, draws: window.auditDraws - count, elapsed: performance.now() - start }
      })
      if (route === 'journey' && variant !== 'reduced' && variant !== 'coarse') {
        await page.mouse.wheel(0, 350)
        await delay(2100)
      } else if (route === 'services' || route === 'home') {
        await page.mouse.wheel(0, 670)
        await delay(1100)
      }
      const { metrics } = await session.send('Performance.getMetrics')
      const complete = new Promise(resolve => session.once('Tracing.tracingComplete', resolve))
      await session.send('Tracing.end')
      const { stream } = await complete
      let trace = ''
      for (;;) {
        const chunk = await session.send('IO.read', { handle: stream })
        trace += chunk.data
        if (chunk.eof) break
      }
      await session.send('IO.close', { handle: stream })
      const tracePath = join(target, `${phase}-${route}-${variant}.json.gz`)
      await writeFile(tracePath, gzipSync(trace))
      const events = JSON.parse(trace).traceEvents
      const groups = {}
      for (const { name, ph, dur } of events) {
        if (ph !== 'X' || !/^(RunTask|FunctionCall|EvaluateScript|CompileScript|UpdateLayoutTree|Layout|Paint|CompositeLayers|Decode Image|FireAnimationFrame|ParseHTML)$/.test(name)) continue
        const group = groups[name] ??= { count: 0, totalMs: 0 }
        group.count++
        group.totalMs += dur / 1000
      }
      results.runs.push({ route, variant, observed, tracePath, groups, cdp: Object.fromEntries(metrics.map(item => [item.name, item.value])) })
      await save(path, results)
      console.log(route, variant, observed.draws, observed.intervals.length)
    } finally {
      await context.close()
    }
  }
}

async function memory(browser) {
  const results = {}
  const project = name => `[data-showcase-slug="${name}"] .showcase-front [aria-haspopup="dialog"]`
  const cases = {
    project: ['projects', async page => {
      await page.locator(project('hs-imas')).press('Enter')
      const dialog = page.getByRole('dialog', { name: 'HS Imãs', exact: true })
      await dialog.waitFor()
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    }],
    gallery: ['hs', async page => {
      await page.locator('.gallery-thumbnail').first().press('Enter')
      const dialog = page.locator('dialog[open]').last()
      await dialog.waitFor()
      await page.keyboard.press('Escape')
      await page.locator('dialog[open]').waitFor({ state: 'hidden' })
    }],
    preview: ['projects', async page => {
      await page.locator(project('odontoflow')).press('Enter')
      const dialog = page.getByRole('dialog', { name: 'OdontoFlow', exact: true })
      await dialog.locator('.case-gallery').getByRole('button', { name: /Interagir/ }).click()
      const frame = page.locator('dialog[open] iframe')
      await frame.contentFrame().locator('.hero-actions').waitFor()
      const close = page.getByRole('dialog', { name: /Versão mobile interativa/ }).getByRole('button', { name: /Fechar/ })
      await close.click()
      await frame.waitFor({ state: 'detached' })
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    }],
    service: ['services', async page => {
      const card = page.getByRole('article', { name: 'Landing Pages', exact: true })
      const flip = () => card.getByRole('button', { name: /Virar card|Voltar/ }).press('Enter')
      await flip()
      await card.getByRole('link', { name: 'Ver detalhes' }).press('Enter')
      const dialog = page.getByRole('dialog', { name: 'Landing Pages' })
      await dialog.waitFor()
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      await flip()
    }],
    mascot: ['home', async page => {
      await page.getByRole('button', { name: 'Assistente do portfólio', exact: true }).press('Enter')
      const dialog = page.getByRole('dialog', { name: 'Atendimento por IA em breve' })
      await dialog.waitFor()
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    }],
    theme: ['home', async page => {
      await page.getByRole('radio', { name: 'Tema claro' }).press('Space')
      await page.getByRole('radio', { name: 'Tema escuro' }).press('Space')
    }],
    navigation: ['home', async page => {
      await page.goto(origin + routes.contact)
      await page.locator('.header-actions .language').press('Enter')
      await page.waitForURL('**/en/contact/')
      await page.goto(origin)
    }],
  }
  const path = file(`memory-${phase}.json`)
  for (const [name, [route, cycle]] of Object.entries(cases)) {
    const { context, page, session } = await pageFor(browser, profiles.D)
    const snapshots = []
    let completed = 0
    const sample = async () => {
      const dom = await session.send('Memory.getDOMCounters')
      const { usedSize, totalSize } = await session.send('Runtime.getHeapUsage')
      snapshots.push({ cycle: completed, usedSize, totalSize, ...dom, frames: page.frames().length, pages: context.pages().length })
    }
    try {
      page.setDefaultTimeout(5500)
      await goto(page, route)
      await sample()
      for (; completed < 20;) {
        await cycle(page)
        completed++
        if ([5, 10, 20].includes(completed)) await sample()
      }
      await delay(700)
      await sample()
      results[name] = { completed, snapshots }
    } catch (error) {
      results[name] = { completed, snapshots, error: String(error) }
    } finally {
      await context.close()
    }
    await save(path, results)
    console.log(name, completed)
  }
}

async function interactions(browser) {
  const { context, page, session } = await pageFor(browser, { ...profiles.A, cpu: 4 })
  const snapshots = []
  const passages = []
  const visibility = []
  const timing = async () => page.evaluate(() => ({
    events: window.auditMetrics.events,
    longTasks: window.auditMetrics.longTasks,
  }))
  let completed = 0
  try {
    page.setDefaultTimeout(7500)
    await goto(page, 'journey')
    const stage = page.locator('[data-journey-stage]')
    const sample = async () => snapshots.push({ cycle: completed,
      ...await session.send('Memory.getDOMCounters'), ...await session.send('Runtime.getHeapUsage'),
      frames: page.frames().length,
    })
    await sample()
    await stage.evaluate(element => {
      let start
      let input
      window.auditPassages = []
      element.addEventListener('click', () => { input = performance.now() })
      const observer = new MutationObserver(() => {
        const now = performance.now()
        if (element.hasAttribute('data-journey-passing')) start = now
        else if (start !== undefined) {
          window.auditPassages.push({ passageMs: now - start, inputToStartMs: start - input })
          start = undefined
        }
      })
      observer.observe(element, { attributes: true, attributeFilter: ['data-journey-passing'] })
    })
    for (; completed < 20;) {
      const forward = completed % 2 === 0
      const chapter = forward ? 'minecraft' : 'curiosidade'
      await page.locator(`[data-journey-step="${forward ? 1 : -1}"]`).press('Enter')
      await stage.locator(`[data-journey-active][data-journey-frame="${chapter}"]`).waitFor()
      completed++
      if ([5, 10, 20].includes(completed)) await sample()
    }
    passages.push(...await page.evaluate(() => window.auditPassages))
    const foreground = await timing()
    const second = await context.newPage()
    await second.goto('about:blank')
    await second.bringToFront()
    visibility.push({ scenario: 'second tab', value: await page.evaluate(() => document.visibilityState) })
    await second.close()
    await page.bringToFront()
    visibility.push({ scenario: 'returned', value: await page.evaluate(() => document.visibilityState) })
    await save(file('interaction-results.json'), { completed, snapshots, passages, visibility, foreground })
  } catch (error) {
    await save(file('interaction-results.json'), { completed, snapshots, passages, visibility, error: String(error) })
  } finally {
    await context.close()
  }

  const mobile = await pageFor(browser, { ...profiles.B, down: undefined }, true)
  const menu = []
  try {
    for (let repetition = 0; repetition < 3; repetition++) {
      await mobile.page.goto(origin + '/en/contact/')
      const navigation = mobile.page.locator('#main-nav')
      await mobile.page.locator('.menu-toggle').tap({ timeout: 7500 })
      const target = navigation.getByRole('link', { name: 'Projects', exact: true })
      const open = await navigation.getAttribute('data-open')
      await target.tap({ timeout: 7500 })
      await mobile.page.waitForURL('**/en.html#portfolio', { timeout: 7500 })
      const state = await mobile.page.evaluate(() => ({
        active: document.activeElement?.id,
        events: window.auditMetrics.events,
        longTasks: window.auditMetrics.longTasks,
      }))
      menu.push({ repetition: repetition + 1, open, target: '/en.html#portfolio', url: mobile.page.url(), ...state })
    }
  } catch (error) {
    menu.push({ error: String(error), url: mobile.page.url() })
  } finally {
    await mobile.context.close()
  }
  await save(file('menu-cpu4.json'), menu)
}

if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after')
if (mode === 'inventory') {
  await inventory()
} else if (mode === 'smoke') {
  await smoke()
} else if (mode === 'lighthouse') {
  if (!await readJson(file(`trace-${phase}.json`)) || !await readJson(file(`memory-${phase}.json`))) {
    const browser = await chromium.launch({ channel })
    try {
      if (!await readJson(file(`trace-${phase}.json`))) await trace(browser)
      if (!await readJson(file(`memory-${phase}.json`))) await memory(browser)
      if (!await readJson(file(`visual-states-${phase}.json`))) await detailVisuals(browser)
    } finally {
      await browser.close()
    }
  }
  await lighthouse()
} else {
  const browser = await chromium.launch({ channel })
  try {
    if (mode === 'visual') await visual(browser)
    else if (mode === 'trace') await trace(browser)
    else if (mode === 'memory') await memory(browser)
    else if (mode === 'interactions') await interactions(browser)
    else await navigation(browser)
  } finally {
    await browser.close()
  }
}
