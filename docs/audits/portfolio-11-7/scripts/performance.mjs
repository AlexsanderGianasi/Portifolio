/* global process, URL, setTimeout, performance, PerformanceObserver, window */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const phase = process.argv[2]
if (!['before', 'after', 'verified'].includes(phase)) throw new Error('Use before, after ou verified')
const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const browser = await chromium.launch({ channel: 'msedge' })
const samples = {}
try {
  for (const path of ['/', '/projetos/', '/servicos/', '/contato/', '/habilidades/', '/sobre/trajetoria/']) {
    const runs = samples[path] = []
    for (let index = 0; index < 3; index++) {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark',
      })
      try {
        await context.addInitScript(() => {
          window.auditLcp = []
          new PerformanceObserver(list => window.auditLcp.push(...list.getEntries().map(entry => entry.startTime)))
            .observe({ type: 'largest-contentful-paint', buffered: true })
        })
        const page = await context.newPage()
        const client = await context.newCDPSession(page)
        await client.send('Network.enable')
        await client.send('Network.setCacheDisabled', { cacheDisabled: true })
        await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
        await client.send('Network.emulateNetworkConditions', {
          offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 100000, connectionType: 'cellular3g',
        })
        await client.send('Performance.enable')
        const response = await page.goto(origin + path)
        if (!response?.ok()) throw new Error(`HTTP ${response?.status()} for ${path}`)
        await new Promise(resolve => setTimeout(resolve, 950))
        const timing = await page.evaluate(() => {
          const resources = performance.getEntriesByType('resource')
          const navigation = performance.getEntriesByType('navigation')[0]
          return {
            lcp: window.auditLcp.at(-1), requests: resources.length + 1,
            js: resources.filter(item => /\.m?js(?:\?|$)/.test(item.name)).reduce((total, item) => total + item.transferSize, 0),
            transfer: navigation.transferSize + resources.reduce((total, item) => total + item.transferSize, 0),
            routeScripts: resources.filter(item => /\/(?:journey|skills-page|contact-page|services-store|light-rays)-[^/]+\.js$/.test(item.name)).map(item => new URL(item.name).pathname),
          }
        })
        const { metrics } = await client.send('Performance.getMetrics')
        runs.push({ ...timing, taskMs: metrics.find(item => item.name === 'TaskDuration').value * 1000 })
      } finally {
        await context.close()
      }
    }
  }
} finally {
  await browser.close()
  await writeFile(new URL('../data/targeted-performance-' + phase + '.json', import.meta.url),
    JSON.stringify({ window: 'load + 950 ms', profile: '11.3 B, CDP direto', samples }, null, 2) + '\n')
}




