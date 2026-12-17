/* global document, getComputedStyle, performance, PerformanceObserver, window, setTimeout, URL */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const browser = await chromium.launch({ channel: 'msedge' })
const results = []
try {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    for (let run = 0; run < (reducedMotion === 'reduce' ? 3 : 5); run++) {
      for (const phase of run % 2 ? ['after', 'before'] : ['before', 'after']) {
        const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
          isMobile: true, hasTouch: true, colorScheme: 'dark', reducedMotion })
        try {
          const page = await context.newPage()
          const errors = []
          page.on('pageerror', error => errors.push(error.message))
          const client = await context.newCDPSession(page)
          await client.send('Network.enable')
          await client.send('Network.setCacheDisabled', { cacheDisabled: true })
          await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
          await client.send('Network.emulateNetworkConditions', { offline: false, latency: 150,
            downloadThroughput: 200000, uploadThroughput: 100000 })
          await page.addInitScript(() => {
            const samples = [], lcp = [], tasks = [], paints = []
            let ready = null
            window.addEventListener('bella-massa-ready', () => { ready = performance.now() }, { once: true })
            for (const [type, values, digest] of [
              ['largest-contentful-paint', lcp, item => ({ at: item.startTime, tag: item.element?.tagName, text: item.element?.textContent?.trim().slice(0, 90) })],
              ['paint', paints, item => ({ at: item.startTime, name: item.name })],
              ['longtask', tasks, item => ({ at: item.startTime, duration: item.duration })],
            ]) new PerformanceObserver(list => values.push(...list.getEntries().map(digest))).observe({ type, buffered: true })

            const opacity = node => {
              let result = 1
              for (let item = node; item; item = item.parentElement) {
                const style = getComputedStyle(item)
                if (style.visibility === 'hidden' || style.display === 'none') return 0
                result *= Number(style.opacity)
              }
              return node ? result : 0
            }
            const sample = () => {
              const heading = document.querySelector('#inicio h1')
              const action = document.querySelector('#inicio a[href="#cardapio"]')
              const loader = document.querySelector('.bakery-loading')
              const rect = loader?.getBoundingClientRect()
              samples.push({ at: performance.now(), h1: Boolean(heading), heading: opacity(heading), action: opacity(action),
                loader: loader ? { opacity: opacity(loader), width: rect.width, height: rect.height, pointer: getComputedStyle(loader).pointerEvents } : null })
              if (performance.now() < 8000) setTimeout(sample, 150)
            }
            setTimeout(sample, 0)
            window.auditBella = () => ({ samples, lcp, paints, tasks, ready })
          })
          const origin = phase === 'before' ? 'http://127.0.0.1:4597' : 'http://127.0.0.1:4599'
          const response = await page.goto(origin + '/projects/padaria/', { waitUntil: 'commit' })
          if (!response?.ok()) throw new Error(`HTTP ${response?.status()} for ${phase}`)
          const metrics = await page.evaluate(async () => {
            await new Promise(resolve => setTimeout(resolve, Math.max(0, 8000 - performance.now())))
            return window.auditBella()
          })
          results.push({ phase, reducedMotion, run: run + 1, errors, ...metrics })
          if (run === 0 && reducedMotion === 'no-preference') {
            await page.screenshot({ path: `docs/audits/portfolio-11-7-1/evidence/${phase}-bella-8s.png` })
          }
        } finally { await context.close() }
      }
      await writeFile(new URL('../data/bella-cdp.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
    }
  }
} finally { await browser.close() }
