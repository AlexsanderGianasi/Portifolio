/* global document, window, performance, PerformanceObserver, getComputedStyle, setTimeout, process, URL */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const browser = await chromium.launch({ channel: 'msedge' })
const results = []
try {
  for (const reducedMotion of ['no-preference','reduce']) for (let run = 1; run <= 3; run++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true, colorScheme: 'dark', reducedMotion })
    await context.addInitScript(() => {
      const events = [], lcp = []
      let ready = null
      window.addEventListener('bella-massa-ready', () => { ready = performance.now() }, { once: true })
      new PerformanceObserver(list => lcp.push(...list.getEntries().map(entry => ({
        at: entry.startTime, tag: entry.element?.tagName, className: entry.element?.className,
        resource: entry.url, text: entry.element?.textContent?.trim().slice(0, 100),
      })))).observe({ type: 'largest-contentful-paint', buffered: true })
      const inspect = () => {
        const title = document.querySelector('h1')
        const chain = []
        for (let element = title; element; element = element.parentElement) {
          const style = getComputedStyle(element)
          chain.push({ tag: element.tagName, opacity: Number(style.opacity), visibility: style.visibility })
        }
        const shown = chain.length && chain.every(item => item.visibility !== 'hidden') && chain.reduce((opacity, item) => opacity * item.opacity, 1) > .95
        const overlay = document.querySelector('.bakery-loading')
        const loader = overlay ? { opacity: Number(getComputedStyle(overlay).opacity), visible: getComputedStyle(overlay).display !== 'none' } : null
        events.push({ at: performance.now(), title: title?.textContent?.trim(), shown: Boolean(shown), chain, loader, ready })
        if (performance.now() < 8000) setTimeout(inspect, 100)
      }
      window.timeline = { events, lcp }
      setTimeout(inspect, 0)
    })
    try {
      const page = await context.newPage()
      const client = await context.newCDPSession(page)
      await client.send('Network.enable')
      await client.send('Network.setCacheDisabled', { cacheDisabled: true })
      await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
      await client.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 100000 })
      await page.goto(origin + '/projects/padaria/', { waitUntil: 'commit' })
      await page.evaluate(() => new Promise(resolve => setTimeout(resolve, Math.max(0, 8150 - performance.now()))))
      results.push({ reducedMotion, run, ...await page.evaluate(() => window.timeline) })
    } finally { await context.close() }
  }
} finally {
  await browser.close()
  await writeFile(new URL('../data/bella-timeline.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
}
