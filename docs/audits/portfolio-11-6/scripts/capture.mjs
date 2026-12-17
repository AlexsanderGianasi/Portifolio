/* global process, URL, document */
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const phase = process.argv[2]
if (!['before', 'after', 'verified'].includes(phase)) throw new Error('Use before, after ou verified')
const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4596'
const output = new URL('../evidence/' + phase + '/', import.meta.url)
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge' })
const cases = {
  home: ['/', '/en.html'],
  journey: ['/sobre/trajetoria/', '/en/about/journey/'],
  projects: ['/projetos/', '/en/projects/'],
  skills: ['/habilidades/', '/en/skills/soft-skills/'],
  services: ['/servicos/', '/en/services/'],
  contact: ['/contato/', '/en/contact/'],
}
const screens = [
  { label: 'desktop', width: 1440, height: 900, en: false, theme: 'dark' },
  { label: 'tablet', width: 820, height: 1180, en: true, theme: 'light' },
  { label: 'mobile', width: 390, height: 844, en: false, theme: 'light' },
]
const reports = []
const capture = (page, name) => page.screenshot({
  path: fileURLToPath(new URL(name + '.png', output)), animations: 'disabled', caret: 'hide',
})
try {
  for (const { label, width, height, en, theme } of screens) {
    for (const [name, addresses] of Object.entries(cases)) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', colorScheme: theme })
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
      try {
        await page.goto(origin + addresses[Number(en)])
        await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
        await page.evaluate(async () => { await document.fonts.ready })
        await capture(page, label + '-' + name)
        if (name === 'home' && label === 'desktop') {
          await page.getByRole('button', { name: 'Assistente do portfólio' }).press('Enter')
          await page.getByRole('dialog', { name: 'Atendimento por IA em breve' }).waitFor()
          await capture(page, 'desktop-mascot')
          await page.keyboard.press('Escape')
          await page.locator('.site-footer').scrollIntoViewIfNeeded()
          await capture(page, 'desktop-footer')
        }
        if (name === 'home' && label === 'mobile') {
          await page.locator('.menu-toggle').press('Enter')
          await page.locator('#main-nav[data-open="true"]').waitFor()
          await capture(page, 'mobile-menu')
        }
        if (name === 'projects' && label === 'desktop') {
          await page.locator('[data-showcase-slug="odontoflow"] .showcase-front [aria-haspopup="dialog"]').press('Enter')
          await page.getByRole('dialog', { name: 'OdontoFlow', exact: true }).waitFor()
          await capture(page, 'desktop-project-dialog')
        }
        if (name === 'services' && label === 'desktop') {
          const card = page.getByRole('article', { name: 'Landing Pages', exact: true })
          await card.getByRole('button', { name: /^Virar card/ }).press('Enter')
          await capture(page, 'desktop-service-flip')
          await card.getByRole('link', { name: 'Ver detalhes' }).press('Enter')
          await page.getByRole('dialog', { name: 'Landing Pages', exact: true }).waitFor()
          await capture(page, 'desktop-service-dialog')
        }
        if (name === 'contact' && label === 'tablet') {
          await page.locator('#contact-form').scrollIntoViewIfNeeded()
          await capture(page, 'tablet-contact-form')
        }
        reports.push({ name, label, errors })
      } catch (error) {
        reports.push({ name, label, errors, failure: String(error) })
      } finally {
        await context.close()
      }
    }
  }
} finally {
  await browser.close()
  await writeFile(new URL('../data/visual-' + phase + '.json', import.meta.url), JSON.stringify(reports, null, 2) + '\n')
}
if (reports.some(report => report.failure || report.errors.length > 0)) process.exitCode = 1


