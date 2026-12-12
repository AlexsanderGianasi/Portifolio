/* global console, window, PerformanceObserver, performance, URL */
import { writeFile, readdir, stat, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'

const root = 'docs/audits/portfolio-11'
const base = 'http://127.0.0.1:4597'
const pages = ['/', '/sobre/trajetoria/', '/projetos/', '/habilidades/', '/servicos/', '/contato/', '/projetos/hs-imas/', '/projects/odontoflow/', '/projects/padaria/']
const profiles = [
  { name:'desktop', width:1440, height:900, cpu:1 },
  { name:'mobile-4x', width:390, height:844, cpu:4, down:200000, latency:150 },
  { name:'mobile-6x', width:360, height:640, cpu:6, down:87500, latency:250 },
]
const all = []

function observe() {
  const read = []
  for (const type of ['largest-contentful-paint','layout-shift','longtask','event']) {
    try {
      new PerformanceObserver(records => {
        for (const entry of records.getEntries()) {
          read.push({ type: entry.entryType, value: entry.value, time: entry.startTime, duration: entry.duration,
            interactionId: entry.interactionId, recentInput: entry.hadRecentInput, lcp: entry.element?.tagName,
            lcpSource: entry.url && new URL(entry.url, window.location.href).pathname })
        }
      }).observe({ type, buffered: true, ...(type === 'event' ? { durationThreshold: 16 } : {}) })
    } catch { /* The individual observer may be unsupported. */ }
  }
  window.__auditEntries = read
}

function measure() {
  const entries = window.__auditEntries
  const navigation = performance.getEntriesByType('navigation')[0]
  const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null
  const lcp = entries.filter(x => x.type === 'largest-contentful-paint').at(-1)
  const resource = {}
  for (const item of performance.getEntriesByType('resource')) {
    const url = new URL(item.name)
    const kind = /\.(png|jpeg|jpg|webp|svg|ico|gif|avif)$/i.test(url.pathname) ? 'image'
      : /\.(css)$/i.test(url.pathname) ? 'css' : /\.(js|mjs)$/i.test(url.pathname) ? 'js'
        : /\.(woff2?|ttf|otf)$/i.test(url.pathname) ? 'font' : item.initiatorType
    const type = resource[kind] ??= { bytes: 0, transferBytes: 0, count: 0 }
    type.bytes += item.encodedBodySize
    type.transferBytes += item.transferSize
    type.count++
  }
  const long = entries.filter(item => item.type === 'longtask')
  const shifts = entries.filter(item => item.type === 'layout-shift' && !item.recentInput)
  let cls = 0, bucket = 0, first = 0, prev = 0
  for (const shift of shifts) {
    if (!bucket || shift.time - first > 5000 || shift.time - prev > 1000) {
      first = shift.time
      bucket = 0
    }
    bucket += shift.value
    prev = shift.time
    cls = Math.max(cls, bucket)
  }
  return { status: navigation.responseStatus, ttfb: Math.round(navigation.responseStart), domReady: Math.round(navigation.domContentLoadedEventEnd),
    load: Math.round(navigation.loadEventEnd), fcp: fcp === null ? null : Math.round(fcp),
    lcp: lcp ? Math.round(lcp.time) : null, lcpElement: lcp?.lcp, lcpSource: lcp?.lcpSource,
    cls: Number(cls.toFixed(4)), longTasks: long.length,
    blockingObserved: Math.round(long.filter(task => task.time >= (fcp ?? 0)).reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0)),
    eventMaxObserved: Math.max(0, ...entries.filter(item => item.type === 'event' && item.interactionId).map(item => item.duration)),
    docBytes: navigation.encodedBodySize, docTransfer: navigation.transferSize, resource,
    heapUsed: performance.memory?.usedJSHeapSize ?? null }
}

const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const profile of profiles) {
    const paths = profile.cpu === 6 ? ['/', '/sobre/trajetoria/', '/servicos/', '/contato/'] : pages
    for (const path of paths) {
      for (let run = 1; run <= (profile.cpu === 4 ? 2 : 1); run++) {
        const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height },
          isMobile: profile.cpu > 1, hasTouch: profile.cpu > 1, colorScheme: 'dark' })
        const page = await context.newPage()
        const session = await context.newCDPSession(page)
        await page.addInitScript(observe)
        await session.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu })
        if (profile.down) {
          await session.send('Network.enable')
          await session.send('Network.emulateNetworkConditions', { offline: false, latency: profile.latency,
            downloadThroughput: profile.down, uploadThroughput: profile.down / 2, connectionType: 'cellular3g' })
        }
        for (const cache of profile.cpu === 4 && run === 1 ? ['cold', 'warm'] : ['cold']) {
          let row
          try {
            await page.goto(base + path, { waitUntil: 'load', timeout: 30000 })
            await page.waitForTimeout(850)
            row = await page.evaluate(measure)
          } catch (error) {
            row = { error: error.message.split('\n')[0] }
          }
          all.push({ ...profile, path, cache, run, version: browser.version(), ...row })
          await writeFile(root + '/data/performance.json', JSON.stringify(all, null, 2))
          console.log(profile.name, cache, path, row.lcp ?? row.error ?? 'no-lcp')
        }
        await context.close()
      }
    }
  }
} finally {
  await browser.close()
}

const assets = []
for (const path of await readdir('dist', { recursive: true })) {
  const file = 'dist/' + path.replaceAll('\\', '/')
  const info = await stat(file)
  if (!info.isFile()) continue
  const ext = file.split('.').at(-1)
  const compress = ['js','html','css'].includes(ext)
  const bytes = compress || info.size > 65536 ? await readFile(file) : null
  assets.push({ file, ext, bytes: info.size, gzip: compress ? gzipSync(bytes).length : null,
    sha256: bytes ? createHash('sha256').update(bytes).digest('hex') : null })
}
await writeFile(root + '/data/assets.json', JSON.stringify(assets.sort((a,b) => b.bytes - a.bytes), null, 2))
