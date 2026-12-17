import { fileURLToPath } from 'node:url'
import { realpathSync } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import type { IncomingMessage } from 'node:http'
import { join, resolve } from 'node:path'
import { defineConfig } from 'vite'
import { escapeHtml, getExpandedRoutes, getSiteMetadata, portfolioHref, portfolioPages } from './src/site-metadata.ts'
import { clinic } from './projects/odontoflow/clinic.ts'
import { themeInitScript } from './src/theme.ts'
import { readBuildEnvironment } from './scripts/site-environment.ts'

const loaderInitScript = `{
  const root = document.documentElement
  const showAssetError = () => {
    const notice = document.getElementById('portfolio-asset-error')
    if (!notice) return
    root.removeAttribute('data-portfolio-loading')
    notice.querySelector('button').onclick = () => location.reload()
    notice.hidden = false
  }
  addEventListener('portfolio:asset-error', showAssetError)
  addEventListener('error', (event) => {
    if (event.target instanceof HTMLScriptElement && event.target.type === 'module') showAssetError()
  }, true)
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
const bakeryExport = new URL('./public/projects/padaria/index.html', import.meta.url)
const normalizePath = (path: string) => path.replaceAll('\\', '/')
const privateImportPath = /(?:^|\/)uploads(?:\/|$)|(?:^|\/)docs\/(?:project-imports(?:\/|\.json(?:\.|$))|PROJECT_IMPORT_(?:WORKFLOW|PROMPT)\.md$)/i
const draftModule = '\0portfolio-empty-drafts'

const isDocumentRequest = (request: IncomingMessage) => (request.method === 'GET' || request.method === 'HEAD') && request.headers.accept?.includes('text/html')
const errorLocale = (path: string) => path === '/en' || path.startsWith('/en/') ? 'en' : 'pt'
const absoluteBase = (base: string) => base.startsWith('/') ? base : '/'

async function checkPublic(folder: string) {
  for (const file of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, file.name)
    if (file.isSymbolicLink() || /^(?:uploads$|\.git$|\.env(?:\.|$))/i.test(file.name) || /\.(?:pem|key|pfx|p12)$/i.test(file.name)) {
      throw new Error(`Arquivo ou pasta privada em public/: ${file.name}`)
    }
    if (file.isDirectory()) await checkPublic(path)
  }
}

export default defineConfig(({ mode, command }) => {
  const review = mode === 'review' && command === 'serve'
  if (mode === 'review' && command === 'build') throw new Error('O modo de revisão pode ser usado somente no servidor local.')
  const expandedRoutes = getExpandedRoutes(review)
  const htmlPaths = new Set([
    '/',
    ...Object.values(portfolioPages).flatMap((pages) => Object.values(pages).map((file) => `/${file}`)),
    ...expandedRoutes.map(({ file }) => `/${file}`),
    '/projects/odontoflow/index.html', '/projects/padaria/index.html',
  ])

  const email = readBuildEnvironment().email
  return {
    appType: 'mpa',
    base: './',
    define: {
      __PORTFOLIO_EMAIL__: JSON.stringify(email),
      __PORTFOLIO_CONTACT_AVAILABLE__: JSON.stringify(email !== null),
    },
    // Review fixtures can share node_modules with the running development server.
    cacheDir: review ? '.vite-review' : undefined,
    server: {
      host: review ? '127.0.0.1' : undefined,
      fs: { deny: ['.env', '.env.*', '*.{crt,pem,key,pfx,p12}', '**/.git/**', '**/uploads/**', '**/docs/project-imports/**', '**/docs/project-imports.json*', '**/docs/PROJECT_IMPORT_*.md', ...(!review ? ['**/src/project-drafts.ts'] : [])] },
    },
    plugins: [{
      name: 'portfolio-head',
      enforce: 'pre',
      async buildStart() {
        if (command === 'build') await checkPublic(fileURLToPath(new URL('./public/', import.meta.url)))
      },
      resolveId(id) {
        if (!review && id === './project-drafts.ts') return draftModule
        return undefined
      },
      load(id) {
        if (id === draftModule) return 'export const projectDrafts = []'
        const path = normalizePath(id.split('?')[0])
        let real = path
        if (!path.includes('/node_modules/')) {
          try { real = normalizePath(realpathSync(path)) } catch { /* virtual modules have no file path */ }
        }
        if (privateImportPath.test(path) || privateImportPath.test(real)) this.error('O material privado de importação não pode fazer parte do site.')
        return undefined
      },
      configurePreviewServer(server) {
        const prefix = absoluteBase(server.config.base)
        const aliases = new Map([
          ['index.html', ''], ['en', 'en.html'], ['en/', 'en.html'],
          ['servicos.html', 'servicos/'], ['services.html', 'en/services/'],
          ...expandedRoutes.filter(({ path }) => path.endsWith('/')).flatMap(({ path, file }) =>
            [[path.slice(0, -1), path], [file, path]] as const),
          ...['projects/odontoflow', 'projects/padaria'].flatMap(path =>
            [[path, path + '/'], [path + '/index.html', path + '/']] as const),
        ])
        const renderError = async (path: string, response: import('node:http').ServerResponse) => {
          const file = portfolioHref('not-found', errorLocale(path))
          const page = await readFile(resolve(server.config.root, server.config.build.outDir, file), 'utf8')
          response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
            .end(page.replace(/<base href="[^"]*">/, () => `<base href="${escapeHtml(prefix)}">`))
        }

        server.middlewares.use(async (request, response, next) => {
          if (request.method !== 'GET' && request.method !== 'HEAD') return next()
          const url = new URL(request.url ?? '/', 'http://localhost')
          if (!url.pathname.startsWith(prefix)) return next()
          const path = url.pathname.slice(prefix.length)
          const target = aliases.get(path)
          if (target !== undefined) {
            response.writeHead(308, { Location: prefix + target + url.search }).end()
            return
          }
          if (path !== '404.html' && path !== 'en/404.html') return next()
          try { await renderError('/' + path, response) } catch (error) { next(error) }
        })

        return () => {
          server.middlewares.use(async (request, response, next) => {
            if (!isDocumentRequest(request)) return next()
            const path = new URL(request.url ?? '/', 'http://localhost').pathname
            if (htmlPaths.has(path)) return next()
            try { await renderError(path, response) } catch (error) { next(error) }
          })
        }
      },
      configureServer(server) {
        async function renderRoute(route: typeof expandedRoutes[number], base: string) {
          const file = portfolioPages.home[route.locale]
          const template = await readFile(new URL(`./${file}`, import.meta.url), 'utf8')
          const metadata = getSiteMetadata(route.page, route.locale, route.slug, review)
          const html = await server.transformIndexHtml(`/${file}`, template)
          const robots = route.page === 'not-found' ? '<meta name="robots" content="noindex">' : ''
          return html
            .replace('<head>', () => `<head><base href="${escapeHtml(base)}">${robots}`)
            .replace('<body>', () => `<body data-page="${route.page}"${route.slug ? ` data-slug="${escapeHtml(route.slug)}"` : ''}>`)
            .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(metadata.title)}</title>`)
            .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${escapeHtml(metadata.description)}">`)
        }

        server.middlewares.use(async (request, response, next) => {
          if (review) {
            if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress ?? '')) {
              response.writeHead(403).end()
              return
            }
            response.setHeader('X-Robots-Tag', 'noindex, nofollow')
          }
          let path: string
          try { path = normalizePath(decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)).slice(1) }
          catch { response.writeHead(400).end(); return }
          if (privateImportPath.test(path) || (!review && /(?:^|\/)project-drafts\.ts$/i.test(path))) {
            response.writeHead(404).end()
            return
          }
          if (path === 'projects/padaria') {
            response.writeHead(308, { Location: '/projects/padaria/' }).end()
            return
          }
          if (path === 'projects/padaria/' || path === 'projects/padaria/index.html') {
            try {
              const html = await readFile(bakeryExport)
              response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
            } catch (error) {
              next(error)
            }
            return
          }
          const route = expandedRoutes.find((item) => item.path === path || item.path === `${path}/` || item.file === path)
          if (!route) return next()
          if (route.path === `${path}/`) {
            response.writeHead(308, { Location: `/${route.path}` }).end()
            return
          }
          try {
            const missing = route.page === 'not-found'
            const html = await renderRoute(route, missing ? absoluteBase(server.config.base) : route.base)
            response.writeHead(missing ? 404 : 200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
          } catch (error) {
            next(error)
          }
        })

        return () => {
          server.middlewares.use(async (request, response, next) => {
            if (!isDocumentRequest(request)) return next()
            const path = new URL(request.url ?? '/', 'http://localhost').pathname
            if (htmlPaths.has(path)) return next()
            const locale = errorLocale(path)
            const route = expandedRoutes.find(item => item.page === 'not-found' && item.locale === locale)
            if (!route) return next()
            try {
              const html = await renderRoute(route, absoluteBase(server.config.base))
              response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
            } catch (error) {
              next(error)
            }
          })
        }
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
      manifest: true,
      rolldownOptions: {
        input: {
          ...Object.fromEntries(mainPages.map(({ page, locale, path }) => [`${page}-${locale}`, path])),
          odontoflow: clinicPage,
        },
        output: { comments: { legal: true } },
      },
    },
  }
})
