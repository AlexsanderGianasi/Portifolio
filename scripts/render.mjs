import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { escapeHtml, person, render, renderDemos, shareImage, siteMetadata, staticAssets } from '../.prerender/prerender.js'

const dist = new URL('../dist/', import.meta.url)
const source = new URL('../', import.meta.url)
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL.replace(/\/?$/, '/')) : null
const pages = { pt: 'index.html', en: 'en.html' }
for (const locale of ['pt', 'en']) {
  const page = new URL(pages[locale], dist)
  const template = await readFile(page, 'utf8')
  const { title, description, socialLocale, imageAlt } = siteMetadata[locale]
  const html = render(locale)
  const canonical = site && new URL(locale === 'pt' ? '' : pages.en, site).href
  const alternates = site ? [
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<link rel="alternate" hreflang="pt-BR" href="${escapeHtml(site.href)}">`,
    `<link rel="alternate" hreflang="en" href="${escapeHtml(new URL(pages.en, site).href)}">`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(site.href)}">`,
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
    throw new Error(`Prerender placeholders missing from ${pages[locale]}`)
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

for (const { slug, html } of renderDemos()) {
  const page = new URL(`projects/${slug}/index.html`, dist)
  const template = await readFile(page, 'utf8')
  if (!template.includes('<div id="root"></div>')) throw new Error(`Prerender placeholder missing from ${slug}`)
  await writeFile(page, template.replace('<div id="root"></div>', () => `<div id="root" data-prerendered="true">${html}</div>`))
}
