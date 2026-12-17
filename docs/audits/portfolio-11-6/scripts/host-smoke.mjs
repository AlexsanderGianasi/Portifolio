/* global document, URL, fetch, process, window */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, stat, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, resolve } from 'node:path'
import { brotliCompressSync, gzipSync, constants } from 'node:zlib'
import { chromium, expect } from '@playwright/test'

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.pdf': 'application/pdf',
}
const redirects = new Map([['index.html', ''], ['en', 'en.html'], ['en/', 'en.html'],
  ['servicos.html', 'servicos/'], ['services.html', 'en/services/']])
const digest = text => createHash('sha256').update(text.replace(/\r\n?/g, '\n')).digest('base64')
const headers = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}
function policy(html, demo) {
  const hashes = [...new Set([...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attributes, body]) => body && !/\b(?:src\s*=|application\/ld\+json)/i.test(attributes))
    .map(([, , body]) => `'sha256-${digest(body)}'`))]
  const frame = demo ? "'self'" : "'none'"
  return [
    "default-src 'self'", "base-uri 'self'", "object-src 'none'", `frame-ancestors ${frame}`,
    `script-src 'self' ${hashes.join(' ')}`.trim(), "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:", "font-src 'self' data:", "frame-src 'self' https://www.hsimas.com",
    "connect-src 'self' https://api.emailjs.com", "form-action 'self' mailto:",
  ].join('; ')
}

async function directory(root, name) {
  return (await stat(resolve(root, name)).catch(() => null))?.isDirectory() ?? false
}

async function host(root, mount, staging) {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost')
      if (!['GET', 'HEAD'].includes(request.method)) return response.writeHead(405).end()
      if (!url.pathname.startsWith(mount)) return response.writeHead(404).end()
      const path = decodeURIComponent(url.pathname.slice(mount.length))
      if (path.split('/').some(segment => segment.startsWith('.')) || /[\\:]/.test(path) || path.includes('\0')) {
        return response.writeHead(404).end()
      }
      const demo = path.startsWith('projects/')
      const english = path === 'en' || path.startsWith('en/')
      const target = redirects.get(path) ?? (path.endsWith('/index.html') ? path.slice(0, -10)
        : path && !path.endsWith('/') && await directory(root, path) ? path + '/' : undefined)
      if (target !== undefined) return response.writeHead(308, { Location: mount + target + url.search }).end()

      const name = path === '' || path.endsWith('/') ? path + 'index.html' : path
      const errorDocument = /^(?:en\/)?404\.html$/.test(name)
      let body = await readFile(resolve(root, name)).catch(() => null)
      if (!body && !request.headers.accept?.includes('text/html')) {
        return response.writeHead(404, { ...headers, 'Cache-Control': 'no-store' }).end()
      }
      const status = body && !errorDocument ? 200 : 404
      const type = status === 404 ? mime['.html'] : mime[extname(name)] ?? 'application/octet-stream'
      if (status === 404) body = await readFile(resolve(root, english ? 'en/404.html' : '404.html'))
      const output = {
        ...headers, 'Content-Type': type, 'X-Frame-Options': demo ? 'SAMEORIGIN' : 'DENY',
        'Cache-Control': status === 404 ? 'no-store'
          : /^assets\/.+-[A-Za-z0-9_-]{8}\.(?:js|css|woff2)$/.test(name)
            ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate',
      }
      if (staging || status === 404 || demo) output['X-Robots-Tag'] = 'noindex'
      if (type.startsWith('text/html')) output['Content-Security-Policy-Report-Only'] = policy(body.toString(), demo)
      if (/^(?:text\/|application\/(?:xml|json))/.test(type)) {
        output.Vary = 'Accept-Encoding'
        if (request.headers['accept-encoding']?.includes('br')) {
          body = brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } })
          output['Content-Encoding'] = 'br'
        } else if (request.headers['accept-encoding']?.includes('gzip')) {
          body = gzipSync(body)
          output['Content-Encoding'] = 'gzip'
        }
      }
      response.writeHead(status, { ...output, 'Content-Length': body.length }).end(request.method === 'HEAD' ? undefined : body)
    } catch {
      response.writeHead(400).end()
    }
  })
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  return { server, origin: `http://127.0.0.1:${server.address().port}${mount}` }
}

const results = {}
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const staging of [true, false]) {
    const { server, origin } = await host(resolve(process.argv[staging ? 2 : 3]), staging ? '/portfolio/' : '/', staging)
    const name = staging ? 'staging' : 'release'
    const samples = []
    const violations = []
    const endpoints = []
    results[name] = { mount: new URL(origin).pathname, samples, violations, endpoints }
    try {
      const check = async (path, status, type, encoding = 'br') => {
        const response = await fetch(origin + path, { redirect: 'manual', headers: {
          'accept': type?.startsWith('text/html') ? 'text/html' : '*/*', 'accept-encoding': encoding,
        } })
        assert.equal(response.status, status, path)
        if (type) assert.match(response.headers.get('content-type') ?? '', new RegExp('^' + type))
        samples.push({ path, status, headers: Object.fromEntries(response.headers) })
        return await response.text()
      }
      const html = await check('', 200, 'text/html')
      const assets = [...html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map(([, path]) => path)
      await check(assets.find(path => path.endsWith('.js')), 200, 'text/javascript', 'gzip')
      await check(assets.find(path => path.endsWith('.css')), 200, 'text/css')
      const stylesheet = await check(assets.find(path => path.endsWith('.css')), 200, 'text/css')
      const font = /url\(["']?(\.\/)?([^()"']+\.woff2)/.exec(stylesheet)?.[2]
      if (font) await check('assets/' + font, 200, 'font/woff2')
      await check('en.html', 200, 'text/html')
      await check('servicos.html?source=fixture', 308)
      await check('en/missing-audit/deep/', 404, 'text/html')
      await check('unavailable-audit/', 404, 'text/html')
      await check('assets/missing-audit.js', 404)
      await check('images/profile/hero-transparent-640.webp', 200, 'image/webp')
      await check('favicon.svg', 200, 'image/svg')
      await check('assets/downloads/Alexsander_Gianasi_Curriculo.pdf', 200, 'application/pdf')
      await check('robots.txt', 200, 'text/plain')
      if (!staging) await check('sitemap.xml', 200, 'application/xml')
      await check('projects/odontoflow/', 200, 'text/html')
      await check('projects/padaria/', 200, 'text/html')
      const context = await browser.newContext({ reducedMotion: 'reduce' })
      try {
        await context.addInitScript(() => {
          window.portfolioPolicyEvents = []
          document.addEventListener('securitypolicyviolation', event => {
            window.portfolioPolicyEvents.push({ directive: event.effectiveDirective, blocked: event.blockedURI })
          })
        })
        await context.route(/^https?:\/\//, route => {
          const url = new URL(route.request().url())
          if (url.origin === new URL(origin).origin) return route.continue()
          endpoints.push(url.hostname)
          return route.abort()
        })
        const page = await context.newPage()
        for (const path of ['', 'en/about/journey/', 'projetos/', 'servicos/', 'en/contact/', 'projects/odontoflow/', 'projects/padaria/']) {
          await page.goto(origin + path)
          await expect(page.locator('h1').first()).toBeVisible()
          if (path === 'projetos/') {
            const card = page.locator('[data-showcase-slug="odontoflow"]')
            await card.locator('.showcase-front [aria-haspopup="dialog"]').press('Enter')
            await expect(page.getByRole('dialog')).toBeVisible()
            const project = page.getByRole('dialog', { name: 'OdontoFlow', exact: true })
            await project.getByRole('button', { name: 'Interagir · Versão mobile interativa · OdontoFlow', exact: true }).first().press('Enter')
            const preview = page.frameLocator('.case-mobile-preview iframe')
            await expect(preview.locator('h1')).toBeVisible()
            await page.keyboard.press('Escape')
            await page.keyboard.press('Escape')
          }
          const events = await page.evaluate(() => window.portfolioPolicyEvents)
          violations.push(...events.map(event => ({ path, ...event })))
        }
        await page.goto(origin + 'en/contact/?reason=other#contact-form')
        const form = page.locator('#contact-form')
        await form.locator('[name=name]').fill('Fixture')
        await form.locator('[name=email]').fill('fixture@example.test')
        await form.locator('[name=subject]').fill('Fixture subject')
        await form.locator('[name=message]').fill('Synthetic draft')
        await form.locator('button[type=submit]').click()
        await expect(form.getByRole('status')).toContainText('Form delivery is unavailable')
        await expect(form.locator('[name=message]')).toHaveValue('Synthetic draft')
        assert(!endpoints.includes('api.emailjs.com'))
        results[name].disabledFormPreservesDraft = true
      } finally {
        await context.close()
      }
    } finally {
      server.close()
      server.closeAllConnections()
    }
  }
} finally {
  await browser.close()
  await writeFile(new URL('../data/host-smoke.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
}
