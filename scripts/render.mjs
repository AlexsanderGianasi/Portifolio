import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { escapeHtml, getSiteMetadata, person, portfolioHref, portfolioPages, render, renderDemos, shareImage, siteMetadata, staticAssets } from '../.prerender/prerender.js'

const dist = new URL('../dist/', import.meta.url)
const source = new URL('../', import.meta.url)
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL.replace(/\/?$/, '/')) : null
const entries = Object.entries(portfolioPages).flatMap(([kind, pages]) => Object.entries(pages).map(([locale, file]) => ({ kind, locale, file })))
for (const { kind, locale, file } of entries) {
  const page = new URL(file, dist)
  const template = await readFile(page, 'utf8')
  const { title, description, socialLocale, imageAlt } = getSiteMetadata(kind, locale)
  const html = render(locale, kind)
  const canonical = site && new URL(portfolioHref(kind, locale), site).href
  const alternates = site ? [
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<link rel="alternate" hreflang="pt-BR" href="${escapeHtml(new URL(portfolioHref(kind, 'pt'), site).href)}">`,
    `<link rel="alternate" hreflang="en" href="${escapeHtml(new URL(portfolioHref(kind, 'en'), site).href)}">`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(new URL(portfolioHref(kind, 'pt'), site).href)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(new URL(shareImage.src, site).href)}">`,
    `<meta property="og:image:width" content="${shareImage.width}">`,
    `<meta property="og:image:height" content="${shareImage.height}">`,
    `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}">`,
    `<meta name="twitter:card" content="summary">`,
  ].join('\n    ') : ''
  const metadata = [
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${escapeHtml(person.name)}">`,
    `<meta property="og:locale" content="${socialLocale}">`,
    `<meta property="og:locale:alternate" content="${siteMetadata[locale === 'en' ? 'pt' : 'en'].socialLocale}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<script type="application/ld+json">${JSON.stringify({ ...person, ...(site && { url: site.href }) })}</script>`,
    alternates,
  ].join('\n    ')
  if (!template.includes('<div id="root"></div>') || !template.includes('<!-- metadata -->')) {
    throw new Error(`Prerender placeholders missing from ${file}`)
  }
  await writeFile(page, template
    .replace('<!-- metadata -->', () => metadata)
    .replace('<div id="root"></div>', () => `<div id="root" data-prerendered="true">${html}</div>`))
}

const localAssets = new Set(staticAssets.filter((asset) => asset.startsWith('./assets/')))
await Promise.all([...localAssets].map(async (asset) => {
  const target = new URL(asset, dist)
  await mkdir(new URL('.', target), { recursive: true })
  await cp(new URL(asset, source), target)
}))

for (const { path, html } of renderDemos()) {
  const page = new URL(path, dist)
  const template = await readFile(page, 'utf8')
  if (!template.includes('<div id="root"></div>')) throw new Error(`Prerender placeholder missing from ${path}`)
  await writeFile(page, template.replace('<div id="root"></div>', () => `<div id="root" data-prerendered="true">${html}</div>`))
}
