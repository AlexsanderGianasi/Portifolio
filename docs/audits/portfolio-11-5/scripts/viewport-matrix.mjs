/* global document, innerHeight, innerWidth, process, URL */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const sizes = [[320, 568], [360, 640], [375, 812], [390, 844], [430, 932], [667, 375], [844, 390],
  [768, 1024], [820, 1180], [1366, 768], [1440, 900], [1920, 1080], [3440, 1440]]
const routes = [
  ['/', '/en.html'], ['/sobre/trajetoria/', '/en/about/journey/'], ['/projetos/', '/en/projects/'],
  ['/habilidades/', '/en/skills/'], ['/servicos/', '/en/services/'], ['/contato/', '/en/contact/'],
]
const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4595'
const browser = await chromium.launch({ channel: 'msedge' })
const observations = []
const measure = async (page, target) => {
  await target.waitFor()
  const box = await target.boundingBox()
  const { width } = page.viewportSize()
  return {
    width: box.width, height: box.height,
    horizontallyContained: box.x >= -1 && box.x + box.width <= width + 1,
  }
}
try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', colorScheme: width < 900 ? 'light' : 'dark' })
    for (const translations of routes) {
      for (const route of translations) {
        const errors = []
        const record = error => errors.push(error.message)
        page.on('pageerror', record)
        await page.goto(origin + route)
        await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
        await page.locator('h1').first().waitFor()
        const geometry = await page.evaluate(async () => {
          await document.fonts.ready
          const action = document.querySelector('.contact-hero-actions a[href*="wa.me"]')
          const box = action?.getBoundingClientRect()
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            title: document.querySelector('h1')?.textContent,
            whatsapp: box ? { width: box.width, height: box.height, bottom: box.bottom, inFirstViewport: box.bottom <= innerHeight } : null,
          }
        })
        if (route === '/' || route === '/en.html') {
          const toggle = page.locator('.menu-toggle')
          if (await toggle.isVisible()) {
            await toggle.press('Enter')
            const menu = page.locator('#main-nav[data-open="true"]')
            geometry.menu = await measure(page, menu)
            await page.keyboard.press('Escape')
          }
          geometry.mascot = await measure(page, page.getByRole('button', { name: /Assistente do portfólio|Portfolio assistant/ }))
        }
        if (route === '/contato/' || route === '/en/contact/') {
          await page.locator('#contact-privacy').scrollIntoViewIfNeeded()
          geometry.notice = await measure(page, page.locator('#contact-privacy'))
          geometry.form = await measure(page, page.locator('#contact-form'))
        }
        if (route === '/projetos/' || route === '/en/projects/') {
          const card = page.locator('[data-showcase-slug="odontoflow"]')
          geometry.card = await measure(page, card)
          await card.locator('.showcase-front [aria-haspopup="dialog"]').press('Enter')
          geometry.dialog = await measure(page, page.locator('.project-expanded .project-window'))
          await page.keyboard.press('Escape')
        }
        if (route === '/servicos/' || route === '/en/services/') {
          const card = page.locator('.store-card').first()
          geometry.card = await measure(page, card)
          await card.locator('.showcase-front [aria-haspopup="dialog"]').press('Enter')
          geometry.dialog = await measure(page, page.locator('.service-expanded .project-window'))
          await page.keyboard.press('Escape')
        }
        observations.push({ width, height, route, ...geometry, errors })
        page.off('pageerror', record)
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
  await writeFile(new URL('../data/viewport-matrix.json', import.meta.url), JSON.stringify(observations, null, 2) + '\n')
}
const elements = ['card', 'dialog', 'form', 'mascot', 'menu', 'notice']
if (observations.some(result => result.errors.length || result.overflow > 1 ||
  elements.some(name => result[name]?.horizontallyContained === false))) process.exitCode = 1
