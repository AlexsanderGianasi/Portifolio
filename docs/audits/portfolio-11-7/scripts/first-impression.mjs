/* global process, URL, setTimeout, performance, innerWidth, innerHeight */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Use before ou after')
const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const browser = await chromium.launch({ channel: 'msedge' })
const samples = []
try {
  await Promise.all([
    { locale: 'pt', path: '/', viewport: { width: 390, height: 844 } },
    { locale: 'en', path: '/en.html', viewport: { width: 1440, height: 900 } },
  ].map(async ({ locale, path, viewport }) => {
    const page = await browser.newPage({ viewport })
    const start = performance.now()
    await page.goto(origin + path, { waitUntil: 'commit' })
    for (const seconds of [5, 15, 60]) {
      await new Promise(resolve => setTimeout(resolve, Math.max(0, start + seconds * 1000 - performance.now())))
      const elements = await page.locator('h1, .hero-role, .hero-intro, .hero a, header a, .menu-toggle').evaluateAll(nodes => nodes
        .filter(node => {
          const box = node.getBoundingClientRect()
          return box.width && box.height && box.top < innerHeight && box.bottom > 0 && box.left < innerWidth && box.right > 0 &&
            node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !node.closest('[inert]')
        })
        .map(node => ({ text: (node.innerText || node.getAttribute('aria-label') || '').trim(), href: node.getAttribute('href') }))
        .filter(node => node.text))
      samples.push({ locale, viewport, seconds, elements })
    }
    await page.close()
  }))
} finally {
  await browser.close()
  await writeFile(new URL('../data/first-impression-' + phase + '.json', import.meta.url), JSON.stringify(samples, null, 2) + '\n')
}

