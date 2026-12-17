/* global process, URL */
import { writeFile } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
const records = []
try {
  const imagesAndFonts = /\/assets\/.*\.woff2$|\/images\/profile\/hero-transparent-\d+\.webp$/
  page.on('requestfailed', request => records.push({ url: new URL(request.url()).pathname, error: request.failure().errorText }))
  await page.route(imagesAndFonts, route => route.abort('failed'))
  await page.goto(origin + '/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('a[download]').last()).toBeAttached()
  await page.unroute(imagesAndFonts)

  const frameResource = /\/projects\/odontoflow\/$/
  await page.route(frameResource, route => route.abort('failed'))
  await page.goto(origin + '/projetos/')
  await page.locator('[data-showcase-slug="odontoflow"] .showcase-front [aria-haspopup="dialog"]').press('Enter')
  const project = page.getByRole('dialog', { name: 'OdontoFlow', exact: true })
  await project.getByRole('button', { name: 'Interagir · Versão mobile interativa · OdontoFlow', exact: true }).first().press('Enter')
  const preview = page.getByRole('dialog', { name: 'Versão mobile interativa · OdontoFlow', exact: true })
  await expect(preview.getByRole('link', { name: 'Abrir em nova aba' })).toHaveAttribute('href', './projects/odontoflow/')
  await expect(preview.getByRole('button', { name: 'Fechar versão mobile' })).toBeVisible()
  await preview.getByRole('button', { name: 'Fechar versão mobile' }).press('Escape')
  await expect(preview).toBeHidden()

  await page.route(/\/assets\/contact-page-[^/]+\.js$/, route => route.abort('failed'))
  await page.goto(origin + '/en/contact/')
  await expect(page.locator('#portfolio-asset-error')).toBeVisible()
  await expect(page.locator('#portfolio-asset-error button')).toHaveText('Reload page')
  await page.screenshot({ path: 'docs/audits/portfolio-11-7/evidence/screenshots/contact-failure.png', animations: 'disabled' })
} finally {
  await browser.close()
  await writeFile(new URL('../data/resource-failures.json', import.meta.url), JSON.stringify(records, null, 2) + '\n')
}

