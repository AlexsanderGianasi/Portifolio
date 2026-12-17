/* global document, innerHeight, innerWidth, getComputedStyle, process, URL */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const browser = await chromium.launch({ channel: 'msedge' })
const cases = []
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    reducedMotion: 'reduce', recordVideo: { dir: 'docs/audits/portfolio-11-7/evidence/recordings', size: { width: 390, height: 844 } } })
  try {
    const page = await context.newPage()
    await page.goto(origin + '/en.html')
    await page.locator('.menu-toggle').tap()
    await page.locator('#main-nav').getByRole('link', { name: 'Services' }).tap()
    await page.waitForURL('**/en/services/')
    const first = page.locator('.store-card').first()
    await first.locator('.showcase-front [aria-haspopup=dialog]').tap()
    await page.locator('.service-expanded').waitFor()
    await page.setViewportSize({ width: 844, height: 390 })
    cases.push({ flow: 'touch-landscape-service', visible: await page.locator('.service-expanded button.store-dialog-close').isVisible() })
    await page.locator('.service-expanded button.store-dialog-close').tap()
    await page.locator('.service-expanded').waitFor({ state: 'hidden' })
    await page.close()
    await page.video().saveAs('docs/audits/portfolio-11-7/evidence/recordings/touch-services.webm')
  } catch (error) { cases.push({ flow: 'touch-landscape-service', error: String(error) }) }
  finally { await context.close() }

  const page = await browser.newPage({ viewport: { width: 640, height: 768 }, reducedMotion: 'reduce' })
  for (const path of ['/','/sobre/trajetoria/','/projetos/','/habilidades/','/servicos/','/contato/']) {
    await page.goto(origin + path)
    const before = await page.evaluate(() => ({ root: document.documentElement.scrollWidth, viewport: innerWidth }))
    // Text-only diagnostic. Equivalent viewport width is tested separately at 320 CSS pixels.
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
    const after = await page.evaluate(() => {
      const controls = [...document.querySelectorAll('main button, main a, main input, main select')]
      return { root: document.documentElement.scrollWidth, viewport: innerWidth, height: innerHeight,
        clipping: controls.filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2 &&
          getComputedStyle(el).overflowX === 'hidden').slice(0, 8).map(el => (el.textContent || el.getAttribute('aria-label'))?.trim()) }
    })
    cases.push({ flow: 'text-resize', path, before, after })
  }
  await page.close()
} finally {
  await browser.close()
  await writeFile(new URL('../data/manual-checks.json', import.meta.url), JSON.stringify(cases, null, 2) + '\n')
}
