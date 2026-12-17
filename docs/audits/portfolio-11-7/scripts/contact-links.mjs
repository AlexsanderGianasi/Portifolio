/* global process, URL */
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'
import { planGroups, services } from '../../../../src/commercial.ts'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const output = file => new URL('../data/' + file + '.json', import.meta.url)
const browser = await chromium.launch({ channel: 'msedge' })
const paths = {
  pt: ['/', '/projetos/', '/sobre/trajetoria/', '/habilidades/', '/habilidades/soft-skills/', '/servicos/', '/contato/'],
  en: ['/en.html', '/en/projects/', '/en/about/journey/', '/en/skills/', '/en/skills/soft-skills/', '/en/services/', '/en/contact/'],
}
const projectSlugs = ['hs-imas', 'odontoflow', 'bella-massa']
const links = []
const dialogs = []
const commercial = []
const trackedPartners = /(?:^|\.)(?:github\.com|linkedin\.com|instagram\.com|wa\.me)$/i
function destination(href, labels) {
  const url = new URL(href)
  if (url.protocol === 'mailto:') return 'e-mail'
  if (url.pathname.endsWith('.pdf')) return 'currículo'
  if (trackedPartners.test(url.hostname)) return url.hostname
  if (url.origin !== origin) return 'site externo'
  if (url.searchParams.get('reason') === 'quote' || url.hash === '#store-quote-form') return 'orçamento'
  if (url.pathname.includes('/contact/') || url.pathname.includes('/contato/') || url.hash.startsWith('#contact')) return 'contato'
  if (url.pathname.startsWith('/projects/')) return 'demonstração'
  if (url.pathname.startsWith(labels[1]) || url.hash === '#portfolio') return 'projetos'
  if (url.pathname === labels[2] || url.hash === '#about') return 'trajetória e apresentação'
  if (url.pathname.startsWith(labels[3]) || url.hash === '#skills') return 'habilidades'
  if (url.pathname.startsWith(labels[5]) || url.hash === '#featured-services') return 'serviços'
  return 'navegação'
}

async function readLinks(scope, labels) {
  const anchors = await scope.locator('a[href]').evaluateAll(nodes => nodes.map(node => ({
    text: (node.getAttribute('aria-label') || node.textContent).trim().replace(/\s+/g, ' '),
    href: node.href, target: node.getAttribute('target'), rel: node.getAttribute('rel'),
    area: node.closest('dialog, footer, header, main')?.tagName.toLowerCase() ?? 'page',
  })))
  return anchors.map(anchor => ({ ...anchor, purpose: destination(anchor.href, labels) }))
}

function readControls(scope) {
  return scope.locator('button, summary').evaluateAll(nodes => nodes.map(node => ({
    text: (node.getAttribute('aria-label') || node.textContent).trim().replace(/\s+/g, ' '),
    type: node.tagName.toLowerCase(), controls: node.getAttribute('aria-controls'), dialog: node.getAttribute('aria-haspopup'),
  })).filter(item => item.text))
}

async function readDialogs(page, locale, path, labels, cards, dialog) {
  for (const card of await cards.all()) {
    const opener = card.locator('.showcase-front [aria-haspopup="dialog"]')
    const slug = (await opener.getAttribute('href')).split('/').filter(Boolean).at(-1)
    await opener.press('Enter')
    await dialog.waitFor()
    dialogs.push({ locale, path, slug, links: await readLinks(dialog, labels), controls: await readControls(dialog) })
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
  }
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  for (const [locale, labels] of Object.entries(paths)) {
    for (const path of [...labels, ...projectSlugs.map(slug => labels[1] + slug + '/'),
      ...services.map(({ slug }) => labels[5] + slug + '/')]) {
      const response = await page.goto(origin + path)
      if (!response?.ok()) throw new Error(`HTTP ${response?.status()} for ${path}`)
      await page.locator('main h1').first().waitFor()
      links.push({ locale, path, controls: await readControls(page), links: await readLinks(page, labels) })
      if (path === labels[1]) {
        await readDialogs(page, locale, path, labels, page.locator('[data-showcase-slug]'), page.locator('dialog.project-expanded'))
      }
      if (path === labels[5]) {
        await page.locator('.store-expand-button').click()
        await readDialogs(page, locale, path, labels, page.locator('.store-card'), page.locator('dialog.service-expanded'))
      }
      const service = services.find(({ slug }) => path === labels[5] + slug + '/')
      if (service) {
        const price = (await page.locator('main .store-price').textContent()).replace(/\s+/g, ' ').trim()
        const cta = page.locator('main .actions a[href*="reason=quote"]')
        await cta.click()
        await expect(page.locator('#contact-service')).toHaveValue(service.title[locale])
        const selected = await page.locator('#contact-service').inputValue()
        const url = new URL(page.url())
        if (url.pathname !== labels[6] || url.hash !== '#contact-form' || url.searchParams.get('service') !== service.slug ||
          url.searchParams.get('reason') !== 'quote') throw new Error('Invalid contact context for ' + url.pathname + url.search + url.hash)
        commercial.push({ locale, path, slug: service.slug, price, selected, target: url.pathname + url.search + url.hash })
      }
    }
  }
} finally {
  await browser.close()
}

const resume = await readFile('dist/assets/downloads/Alexsander_Gianasi_Curriculo.pdf')
await writeFile(output('cta-inventory'), JSON.stringify({ links, dialogs }, null, 2) + '\n')
await writeFile(output('contact-flow-results'), JSON.stringify({
  serviceRoutes: commercial,
  plans: planGroups.flatMap(group => group.plans.map(({ slug, name, setup, monthly }) => ({ slug, name, setup, monthly }))),
  navigationAndIntents: 'after-e2e.json · stability-contact.spec.mjs',
  messageDelivery: 'EmailJS intercepted by tests; no messages sent',
  resume: { format: resume.subarray(0, 5).toString(), sha256: createHash('sha256').update(resume).digest('hex') },
}, null, 2) + '\n')

