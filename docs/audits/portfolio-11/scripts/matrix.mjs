/* global console, document, window, innerWidth, getComputedStyle, URL */
import { appendFile, mkdir, readdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const root = 'docs/audits/portfolio-11'
const base = 'http://127.0.0.1:4597'
const shots = root + '/evidences/screenshots'
const dimensions = [
  [320,568],[360,640],[360,800],[375,667],[375,812],[390,844],[393,852],[412,915],[414,896],[430,932],
  [768,1024],[820,1180],[1024,768],[1024,1366],[1280,720],[1366,768],[1440,900],
  [1600,900],[1920,1080],[2560,1440],[3840,2160],[2560,1080],[3440,1440],[667,375],[844,390],[932,430],
]
const principal = ['/', '/en.html', '/sobre/', '/sobre/trajetoria/', '/projetos/', '/habilidades/', '/habilidades/soft-skills/', '/servicos/', '/contato/', '/projects/odontoflow/', '/projects/padaria/', '/rota-inexistente/']
const widthSweep = [321,335,350,400,479,480,481,575,576,577,591,592,593,599,600,601,639,640,641,767,769,791,792,793,831,832,833,911,912,913,1023,1025,1100,1199,1200,1201,1279,1281,1536,1800]
const normalize = path => path.replace(/\/index\.html$/, '/')
const pageName = path => path === '/' ? 'home' : path.replace(/(^\/|\/$)/g, '').replace(/[^a-z0-9]+/ig, '-')
const paths = (await readdir('dist', { recursive: true }))
  .filter(file => file.endsWith('.html') && !file.includes('_next'))
  .map(file => normalize('/' + file.replaceAll('\\', '/'))).sort()
const discovered = [...new Set([...paths, '/rota-inexistente/', '/en/unknown-audit/'])]
const requests = new Map()
const summaries = []
const csvHeaders = ['mode','path','width','height','theme','locale','status','overflow','h1','brokenImages','blockedTargets','clippedFaces','minFont','aboveFold','heroBottom','firstProjectTop','logoLoopBottom']
const csvPath = root + '/data/responsive-matrix.csv'
await writeFile(csvPath, csvHeaders.join(',') + '\n')
await mkdir(shots, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge' })

function measure() {
  const onScreen = ({ width, height }) => width > 0 && height > 0
  const clips = [...document.querySelectorAll('.showcase-face,.store-card-face')].filter(face =>
    face.clientHeight && (face.scrollHeight - face.clientHeight > 2 || face.scrollWidth - face.clientWidth > 2),
  ).map(face => [face.className, face.scrollHeight - face.clientHeight, face.scrollWidth - face.clientWidth])
  const controls = [...document.querySelectorAll('main :is(a,button,input,select,textarea,summary)')].filter(control =>
    onScreen(control.getBoundingClientRect()) && !control.closest('[inert], [aria-hidden="true"]'),
  )
  const blocked = controls.flatMap(control => {
    const r = control.getBoundingClientRect()
    const x = r.x + r.width / 2
    const y = r.y + r.height / 2
    if (y < 80 || y > window.innerHeight || x < 0 || x >= innerWidth) return []
    const top = document.elementFromPoint(x, y)
    return top && !control.contains(top) && top.closest('.portfolio-mascot') ? [control.textContent.trim().slice(0, 60)] : []
  })
  const hero = document.querySelector('main section')
  return {
    locale: document.documentElement.lang,
    theme: document.documentElement.dataset.theme || 'light',
    page: document.body.dataset.page,
    h1: [...document.querySelectorAll('h1')].map(element => element.textContent.trim()),
    overflow: document.documentElement.scrollWidth - innerWidth,
    brokenImages: [...document.images].filter(img => img.complete && img.naturalWidth === 0 && img.currentSrc).map(img => new URL(img.currentSrc).pathname),
    blockedTargets: blocked,
    clippedFaces: clips,
    minFont: controls.length ? Math.min(...controls.map(control => parseFloat(getComputedStyle(control).fontSize))) : null,
    aboveFold: controls.filter(control => control.getBoundingClientRect().bottom <= window.innerHeight).length,
    heroBottom: hero ? Math.round(hero.getBoundingClientRect().bottom) : null,
    firstProjectTop: document.querySelector('#portfolio') ? Math.round(document.querySelector('#portfolio').getBoundingClientRect().top) : null,
    logoLoopBottom: document.querySelector('.logo-loop') ? Math.round(document.querySelector('.logo-loop').getBoundingClientRect().bottom) : null,
  }
}

const rows = []
function saveRow(mode, path, width, height, status, metrics) {
  const row = { mode, path, width, height, status, ...metrics }
  rows.push(row)
}

function summarize() {
  return {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content || '',
    canonical: document.querySelector('link[rel="canonical"]')?.href || '',
    alternates: [...document.querySelectorAll('link[hreflang]')].map(link => link.href),
    ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
    robots: document.querySelector('meta[name="robots"]')?.content || '',
    structured: [...document.querySelectorAll('script[type="application/ld+json"]')].map(script => {
      try { const object = JSON.parse(script.text); return object['@type'] || object['@graph']?.map(item => item['@type']) }
      catch { return 'invalid' }
    }),
    headings: [...document.querySelectorAll('h1,h2,h3')].map(el => [el.tagName,el.textContent.trim()]),
    links: [...new Set([...document.querySelectorAll('a[href]')].map(a => a.href))],
    ids: [...document.querySelectorAll('[id]')].map(el => el.id),
    imgWithoutAlt: [...document.images].filter(element => !element.hasAttribute('alt')).length,
    imagesWithoutDimensions: [...document.images].filter(element => !element.hasAttribute('width') || !element.hasAttribute('height')).length,
    forms: document.forms.length,
    unmappedControls: [...document.querySelectorAll('input:not([type=hidden]), textarea, select')].filter(el => !el.labels?.length && !el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')).map(el => el.id || el.name),
    prerendered: document.querySelector('#root')?.dataset.prerendered || null,
  }
}

try {
  const context = await browser.newContext({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await context.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort())
  const page = await context.newPage()
  let errors = []
  let failed = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400 && response.request().resourceType() !== 'document') failed.push([new URL(response.url()).pathname, response.status()])
  })
  for (const path of discovered) {
    await page.setViewportSize({ width: 1440, height: 900 })
    errors = []
    failed = []
    let response
    try {
      response = await page.goto(base + path, { waitUntil: 'load', timeout: 15000 })
      await page.evaluate(() => document.fonts.ready.then(() => true))
      const discovery = await page.evaluate(summarize)
      summaries.push({ path, status: response.status(), resolved: new URL(page.url()).pathname, errors, failed, ...discovery })
      requests.set(path, response.status())
      const major = principal.includes(path) || path === '/en/contact/' || path === '/en/services/' || path === '/en/projects/'
      for (const [width,height] of dimensions) {
        await page.setViewportSize({ width, height })
        const metrics = await page.evaluate(measure)
        saveRow('required', path, width, height, response.status(), metrics)
        if (major && (width === 390 || width === 1440) && height > 780) {
          const stem = pageName(path) + '-' + width + 'x' + height + '-dark'
          await page.screenshot({ path: shots + '/' + stem + '-viewport.png', animations: 'disabled', timeout: 10000 })
          if (width === 1440 || width === 390 && ['/','/servicos/','/contato/','/sobre/trajetoria/'].includes(path)) {
            await page.screenshot({ path: shots + '/' + stem + '-full.png', fullPage: true, animations: 'disabled', timeout: 10000 })
          }
        }
      }
      if (principal.includes(path)) {
        for (const width of widthSweep) {
          await page.setViewportSize({ width, height: 900 })
          saveRow('sweep', path, width, 900, response.status(), await page.evaluate(measure))
        }
        for (const zoom of [100,125,150,200,400]) {
          const width = Math.floor(1280 * 100 / zoom)
          const height = Math.floor(960 * 100 / zoom)
          await page.setViewportSize({ width, height })
          saveRow('reflow-' + zoom, path, width, height, response.status(), await page.evaluate(measure))
        }
      }
      console.log(path, response.status(), discovery.h1?.length ?? discovery.headings.filter(x => x[0] === 'H1').length)
    } catch (error) {
      console.log(path, error.message.split('\n')[0])
      if (!summaries.some(row => row.path === path)) summaries.push({ path, status: response?.status(), errors: [error.message] })
    }
  }
  const destinations = new Map()
  const fragments = []
  for (const page of summaries) {
    for (const href of page.links || []) {
      const link = new URL(href)
      if (link.origin !== base || link.protocol !== 'http:') continue
      const destination = normalize(link.pathname)
      if (!destinations.has(destination)) destinations.set(destination, new Set())
      destinations.get(destination).add(page.path)
      if (link.hash) {
        const target = summaries.find(item => item.path === destination || item.resolved === destination)
        if (target?.ids && !target.ids.includes(decodeURIComponent(link.hash.slice(1)))) fragments.push([page.path, destination, link.hash])
      }
    }
  }
  const linkChecks = []
  for (const [path, referrers] of destinations) {
    let status = requests.get(path)
    if (status === undefined) {
      try { status = (await context.request.get(base + path, { timeout: 3500 })).status() }
      catch (error) { status = error.message.split('\n')[0] }
    }
    linkChecks.push({ path, status, referrers: [...referrers] })
  }
  await writeFile(root + '/data/link-checks.json', JSON.stringify({ local: linkChecks, missingStaticFragments: fragments }, null, 2))
  await context.close()
} finally {
  await browser.close()
  await writeFile(root + '/data/routes.json', JSON.stringify(summaries, null, 2))
  await writeFile(root + '/data/responsive-observations.json', JSON.stringify(rows.filter(row => row.overflow || row.brokenImages.length || row.blockedTargets.length || row.clippedFaces.length), null, 2))
  const csv = rows.map(row => csvHeaders.map(key => '"' + (Array.isArray(row[key]) ? row[key].length : row[key] ?? '').toString().replaceAll('"', '""') + '"').join(',')).join('\n')
  await appendFile(csvPath, csv + '\n')
  console.log('Recorded', summaries.length, 'routes and', rows.length, 'measurements')
}
