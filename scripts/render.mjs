import { cp, mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import { escapeHtml, expandedRoutes, getSiteMetadata, person, portfolioHref, portfolioPages, projects, render, renderDemos, routeScreenEntry, shareImage, siteMetadata, staticAssets } from '../.prerender/prerender.js'
import { prepareBakery } from './prepare-bakery.mjs'

const dist = new URL('../dist/', import.meta.url)
const source = new URL('../', import.meta.url)
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL.replace(/\/?$/, '/')) : null
const manifestPath = new URL('.vite/manifest.json', dist)
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
const entries = Object.entries(portfolioPages).flatMap(([kind, pages]) => Object.entries(pages).map(([locale, file]) => ({ kind, locale, file })))
const templates = Object.fromEntries(await Promise.all(entries.map(async ({ file }) => [file, await readFile(new URL(file, dist), 'utf8')])))
const routes = expandedRoutes.map(({ page, locale, file, slug, base }) => ({ kind: page, locale, file, slug, base, templateFile: portfolioPages.home[locale] }))

function routeAssets(kind, template) {
  const entry = routeScreenEntry(kind)
  if (!entry) return ''
  const visited = new Set()
  const hints = []
  const add = (href, relation) => {
    if (!template.includes(`href="./${href}"`)) hints.push(`<link rel="${relation}" crossorigin href="./${href}">`)
  }
  const walk = (key) => {
    if (visited.has(key)) return
    visited.add(key)
    const chunk = manifest[key]
    if (!chunk) throw new Error(`Missing Vite manifest entry "${key}" for portfolio route "${kind}"`)
    for (const imported of chunk.imports ?? []) walk(imported)
    add(chunk.file, 'modulepreload')
    for (const stylesheet of chunk.css ?? []) add(stylesheet, 'stylesheet')
  }
  walk(entry)
  return [...new Set(hints)].join('\n    ')
}

for (const { kind, locale, file, slug, base, templateFile } of [...entries, ...routes]) {
  const page = new URL(file, dist)
  const template = templates[templateFile ?? file]
  const { title, description, socialLocale, imageAlt, image } = getSiteMetadata(kind, locale, slug)
  const cover = image ?? shareImage
  const project = (kind === 'project' || kind === 'project-technical') && projects.find((item) => item.slug === slug && item.published)
  const structured = project ? {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': kind === 'project-technical' ? 'TechArticle' : 'CreativeWork',
        name: project.title, description, inLanguage: locale === 'pt' ? 'pt-BR' : 'en', keywords: project.technologies,
        ...(project.createdAt && { dateCreated: project.createdAt }),
        ...(project.updatedAt && { dateModified: project.updatedAt }),
        ...(site && { url: new URL(portfolioHref(kind, locale, slug), site).href, image: new URL(cover.src, site).href }),
      },
      ...(site ? [{ '@type': 'BreadcrumbList', itemListElement: [
        ['home', locale === 'pt' ? 'Início' : 'Home'], ['projects', locale === 'pt' ? 'Projetos' : 'Projects'], [kind, project.title],
      ].map(([page, name], index) => ({ '@type': 'ListItem', position: index + 1, name, item: new URL(portfolioHref(page, locale, slug), site).href })) }] : []),
    ],
  } : kind === 'journey' ? {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage', name: title, description, inLanguage: locale === 'pt' ? 'pt-BR' : 'en',
        mainEntity: { '@type': 'Person', name: person.name, sameAs: person.sameAs, ...(site && { url: site.href }) },
        ...(site && { url: new URL(portfolioHref(kind, locale), site).href, image: new URL(cover.src, site).href }),
      },
      ...(site ? [{ '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: locale === 'pt' ? 'Início' : 'Home', item: new URL(portfolioHref('home', locale), site).href },
        { '@type': 'ListItem', position: 2, name: locale === 'pt' ? 'Minha trajetória' : 'My journey', item: new URL(portfolioHref(kind, locale), site).href },
      ] }] : []),
    ],
  } : { ...person, ...(site && { url: site.href }) }
  const html = await render(locale, kind, slug)
  const canonical = site && new URL(portfolioHref(kind, locale, slug), site).href
  const alternates = site && kind !== 'not-found' ? [
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<link rel="alternate" hreflang="pt-BR" href="${escapeHtml(new URL(portfolioHref(kind, 'pt', slug), site).href)}">`,
    `<link rel="alternate" hreflang="en" href="${escapeHtml(new URL(portfolioHref(kind, 'en', slug), site).href)}">`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(new URL(portfolioHref(kind, 'pt', slug), site).href)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(new URL(cover.src, site).href)}">`,
    `<meta property="og:image:width" content="${cover.width}">`,
    `<meta property="og:image:height" content="${cover.height}">`,
    `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}">`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
  ].join('\n    ') : ''
  const metadata = [
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${escapeHtml(person.name)}">`,
    `<meta property="og:locale" content="${socialLocale}">`,
    `<meta property="og:locale:alternate" content="${siteMetadata[locale === 'en' ? 'pt' : 'en'].socialLocale}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<script type="application/ld+json">${JSON.stringify(structured).replace(/</g, '\\u003c')}</script>`,
    alternates,
  ].join('\n    ')
  if (!template.includes('<div id="root"></div>') || !template.includes('<!-- metadata -->')) {
    throw new Error(`Prerender placeholders missing from ${file}`)
  }
  await mkdir(new URL('.', page), { recursive: true })
  await writeFile(page, template
    .replace('<head>', () => `<head>${base ? `\n    <base href="${kind === 'not-found' ? escapeHtml(site?.pathname ?? '/') : base}">` : ''}${kind === 'not-found' ? '\n    <meta name="robots" content="noindex">' : ''}`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${escapeHtml(description)}">`)
    .replace(/<body[^>]*>/, () => `<body data-page="${kind}"${slug ? ` data-slug="${escapeHtml(slug)}"` : ''}>`)
    .replace('<!-- metadata -->', () => metadata)
    .replace('</head>', () => `${routeAssets(kind, template)}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root" data-prerendered="true">${html}</div>`))
}

if (site) {
  const locations = [new URL('./', site), new URL('en.html', site), ...expandedRoutes.filter(({ page }) => page !== 'not-found').map(({ path }) => new URL(path, site))]
  await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locations.map(({ href }) => `\n  <url><loc>${escapeHtml(href)}</loc></url>`).join('')}\n</urlset>\n`)
}
await writeFile(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n${site ? `Sitemap: ${new URL('sitemap.xml', site).href}\n` : ''}`)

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

await prepareBakery(dist, site)
await unlink(manifestPath)
