import { fileURLToPath } from 'node:url'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { escapeHtml, expandedRoutes, getSiteMetadata, portfolioPages } from './src/site-metadata.ts'
import { clinic } from './projects/odontoflow/clinic.ts'
import { themeInitScript } from './src/theme.ts'

const loaderInitScript = `{
  const root = document.documentElement
  const startLoader = (mode) => {
    root.setAttribute('data-portfolio-loading', mode)
    setTimeout(() => root.removeAttribute('data-portfolio-loading'), 3000)
  }
  if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
    startLoader('reload')
  } else try {
    if (!location.hash && !sessionStorage.getItem('portfolio-loader-seen')) {
      sessionStorage.setItem('portfolio-loader-seen', 'true')
      startLoader('initial')
    }
  } catch {}
}`

const mainPages = (Object.keys(portfolioPages) as (keyof typeof portfolioPages)[]).flatMap((page) => (
  (['pt', 'en'] as const).map((locale) => ({
    page, locale, path: fileURLToPath(new URL(portfolioPages[page][locale], import.meta.url)),
  }))
))
const clinicPage = fileURLToPath(new URL('./projects/odontoflow/index.html', import.meta.url))
const bakeryPage = fileURLToPath(new URL('./projects/padaria/index.html', import.meta.url))
const normalizePath = (path: string) => path.replaceAll('\\', '/')
const htmlPaths = new Set([
  ...Object.values(portfolioPages).flatMap((pages) => Object.values(pages).map((file) => `/${file}`)),
  ...expandedRoutes.map(({ file }) => `/${file}`),
  '/projects/odontoflow/index.html', '/projects/padaria/index.html',
])

export default defineConfig({
  appType: 'mpa',
  base: './',
  plugins: [{
    name: 'portfolio-head',
    configurePreviewServer(server) {
      return () => {
        server.middlewares.use(async (request, response, next) => {
          if (request.method !== 'GET' || !request.headers.accept?.includes('text/html')) return next()
          const path = new URL(request.url ?? '/', 'http://localhost').pathname
          if (htmlPaths.has(path)) return next()
          try {
            const page = await readFile(resolve(server.config.root, server.config.build.outDir, '404.html'))
            response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(page)
          } catch {
            next()
          }
        })
      }
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const path = new URL(request.url ?? '/', 'http://localhost').pathname.slice(1)
        const route = expandedRoutes.find((item) => item.path === path || item.path === `${path}/` || item.file === path)
        if (!route) return next()
        if (route.path === `${path}/`) {
          response.writeHead(308, { Location: `/${route.path}` }).end()
          return
        }
        try {
          const file = portfolioPages.home[route.locale]
          const template = await readFile(new URL(`./${file}`, import.meta.url), 'utf8')
          const metadata = getSiteMetadata(route.page, route.locale, route.slug)
          const html = await server.transformIndexHtml(`/${file}`, template)
          response.writeHead(route.page === 'not-found' ? 404 : 200, { 'Content-Type': 'text/html; charset=utf-8' })
          response.end(html
            .replace('<head>', `<head><base href="${route.base}">`)
            .replace('<body>', `<body data-page="${route.page}"${route.slug ? ` data-slug="${escapeHtml(route.slug)}"` : ''}>`)
            .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(metadata.title)}</title>`)
            .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${escapeHtml(metadata.description)}">`))
        } catch (error) {
          next(error)
        }
      })
    },
    transformIndexHtml(html, { filename }) {
      const path = normalizePath(filename)
      if (path === normalizePath(clinicPage)) return {
        html: html
          .replace('__CLINIC_NAME__', () => escapeHtml(clinic.name))
          .replace('__CLINIC_DESCRIPTION__', () => escapeHtml(clinic.description))
          .replace('__CLINIC_BACKGROUND__', () => escapeHtml(clinic.colors.background)),
        tags: [{ tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: clinic.brand.logo }, injectTo: 'head' }],
      }
      const entry = mainPages.find((item) => path === normalizePath(item.path))
      if (!entry) return html
      const metadata = getSiteMetadata(entry.page, entry.locale)
      return {
        html: html
          .replace('__PORTFOLIO_TITLE__', () => escapeHtml(metadata.title))
          .replace('__PORTFOLIO_DESCRIPTION__', () => escapeHtml(metadata.description)),
        tags: [{ tag: 'script', children: `${themeInitScript}\n${loaderInitScript}`, injectTo: 'head' }],
      }
    },
  }],
  build: {
    rolldownOptions: { input: {
      ...Object.fromEntries(mainPages.map(({ page, locale, path }) => [`${page}-${locale}`, path])),
      padaria: bakeryPage, odontoflow: clinicPage,
    } },
  },
})
