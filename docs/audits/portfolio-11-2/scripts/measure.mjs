/* global console, document, process, window */
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const [phase, task] = process.argv.slice(2)
if (!['before', 'after'].includes(phase) || !['matrix', 'sweep', 'diagnostics', 'scroll'].includes(task)) {
  throw new Error('Uso: node measure.mjs <before|after> <matrix|sweep|diagnostics|scroll>')
}
const base = process.env.RESPONSIVE_PREVIEW ?? 'http://127.0.0.1:4594'
const root = 'docs/audits/portfolio-11-2'
const shots = root + '/evidence/' + phase
await mkdir(root + '/data', { recursive: true })
await mkdir(shots, { recursive: true })
const dimensions = [
  [320,568],[360,640],[360,800],[375,667],[375,812],[390,844],[393,852],[412,915],[414,896],[430,932],[480,854],
  [600,960],[768,1024],[800,1280],[820,1180],[834,1194],[912,1368],[1024,768],[1024,1366],[1180,820],[1194,834],[1280,800],
  [568,320],[640,360],[667,375],[800,360],[844,390],[932,430],
  [1280,720],[1366,768],[1440,900],[1536,864],[1920,1080],[2560,1440],[3440,1440],
]
const skillRoutes = ['/habilidades/','/habilidades/soft-skills/','/en/skills/','/en/skills/soft-skills/']
const routes = (await readdir('dist', { recursive: true }))
  .filter(file => file.endsWith('.html') && !file.includes('_next'))
  .map(file => ('/' + file.replaceAll('\\', '/')).replace(/\/index\.html$/, '/')).sort()
routes.push('/endereco-ausente/', '/en/unknown-responsive/')
const main = ['/','/en.html','/projetos/','/en/projects/','/servicos/','/en/services/',
  '/sobre/','/en/about/','/sobre/trajetoria/','/en/about/journey/','/contato/','/en/contact/',...skillRoutes]
const focusRoutes = [...main, '/projetos/hs-imas/', '/en/projects/hs-imas/technical/', '/servicos/sites-institucionais/', '/en/services/institutional-websites/']
  .filter(path => routes.includes(path))

function measure() {
  const html = document.documentElement
  const width = html.clientWidth
  const extra = Math.max(0, html.scrollWidth - width)
  const far = extra ? [...document.querySelectorAll('body *')].flatMap(node => {
    const box = node.getBoundingClientRect()
    return box.width && box.right > width + .5 && !node.closest('[inert], .logo-loop, svg')
      ? [node.id || node.getAttribute('class') || node.nodeName] : []
  }).slice(0, 5) : []
  const samples = [[.5,.5],[.28,.5],[.72,.5],[.5,.28],[.5,.72]]
  const collisions = []
  const smallTargets = []
  const hit = (x, y) => document.elementsFromPoint(x, y)
  const mascot = '.portfolio-mascot,.portfolio-mascot__launcher'
  const label = el => el.getAttribute('aria-label') || el.labels?.[0]?.textContent.trim() || el.textContent.trim().slice(0, 80) || el.tagName
  let controls = 0
  for (const el of document.querySelectorAll('a[href],button,input:not([type="hidden"]),select,textarea,summary,[role="tab"],[role="radio"]')) {
    if (el.matches(':disabled') || el.closest('[inert],[aria-hidden="true"]') || el.closest(mascot)) continue
    const box = el.getBoundingClientRect()
    const y = box.top + box.height / 2
    const x = box.left + box.width / 2
    if (!box.width || !box.height || y < 0 || y >= html.clientHeight || x < 0 || x >= width) continue
    if (!el.contains(hit(x, y).find(node => !node.closest(mascot)))) continue
    controls++
    if (box.width < 24 || box.height < 24) smallTargets.push({ label: label(el), width: Math.round(box.width), height: Math.round(box.height) })
    const matched = samples.filter(([xx, yy]) => {
      const hits = hit(box.left + box.width * xx, box.top + box.height * yy)
      return hits[0]?.closest(mascot) && el.contains(hits.find(node => !node.closest(mascot)))
    }).length
    if (matched) collisions.push({ label: label(el), matched })
  }
  return { locale: html.lang, theme: html.dataset.theme || 'light', width, scrollWidth: html.scrollWidth,
    extra, far, collisions, controls, smallTargets, scrollX: window.scrollX, scrollY: window.scrollY }
}

const browser = await chromium.launch({ channel: 'msedge' })
const results = []
const setup = async (theme, record = false) => {
  const context = await browser.newContext({ colorScheme: theme, reducedMotion: 'reduce', hasTouch: true,
    viewport: { width: 1024, height: 768 },
    ...(record ? { recordVideo: { dir: 'test-results/portfolio-11-2/videos', size: { width: 410, height: 820 } } } : {}),
  })
  await context.route('https://www.hsimas.com/**', route => route.fulfill({ contentType: 'text/html', body: '<h1>HS Imãs · prévia de teste</h1>' }))
  return context
}
const go = async (page, path) => {
  const response = await page.goto(base + path, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready.then(() => null))
  return response.status()
}

async function batches(jobs) {
  await Promise.all([0,1,2].map(async worker => {
    const context = await setup('dark')
    const page = await context.newPage()
    for (const { path, sizes, theme, kind } of jobs.filter((_, i) => i % 3 === worker)) {
      await page.emulateMedia({ colorScheme: theme })
      const status = await go(page, path)
      for (const [requestedWidth, height] of sizes) {
        await page.setViewportSize({ width: requestedWidth, height })
        const data = await page.evaluate(measure)
        results.push({ kind, path, requestedWidth, height, status, result: data.extra || data.collisions.length ? 'review' : 'ok', ...data })
      }
    }
    await context.close()
  }))
  const columns = ['kind','path','requestedWidth','height','locale','theme','status','width','scrollWidth','extra','scrollX','scrollY','far','collisions','controls','smallTargets','result']
  const encode = value => '"' + (Array.isArray(value) ? JSON.stringify(value) : String(value)).replaceAll('"', '""') + '"'
  const name = task === 'matrix' ? 'responsive-matrix' : 'continuous-width-scan'
  results.sort((a,b) => a.path.localeCompare(b.path) || a.kind.localeCompare(b.kind) || a.requestedWidth - b.requestedWidth || a.height - b.height)
  await writeFile(root + '/data/' + name + '-' + phase + '.csv', columns.join(',') + '\n' + results.map(row =>
    columns.map(column => encode(row[column])).join(',')).join('\n') + '\n')
  const affected = results.filter(row => row.extra)
  const ranges = [...new Set(affected.map(row => row.path))].map(path => {
    const data = affected.filter(row => row.path === path)
    return { path, min: Math.min(...data.map(row => row.requestedWidth)), max: Math.max(...data.map(row => row.requestedWidth)),
      maximum: Math.max(...data.map(row => row.extra)), samples: data.length }
  })
  await save(name, { browser: browser.version(), routes: [...new Set(results.map(row => row.path))], sizes: dimensions.length,
    distinctWidths: new Set(results.map(row => row.requestedWidth)).size, measurements: results.length, ranges,
    collisionSamples: results.filter(row => row.collisions.length), httpErrors: results.filter(row => row.status >= 400 && !row.path.includes('unknown-responsive') && !row.path.includes('endereco-ausente') && !row.path.endsWith('404.html')),
    smallTargets: [...new Set(results.flatMap(row => row.smallTargets.map(x => JSON.stringify(x))))].map(JSON.parse),
  })
}
function save(name, value) {
  return writeFile(root + '/data/' + name + '-' + phase + '.json', JSON.stringify(value, null, 2) + '\n')
}

async function diagnostics() {
  let context = await setup('dark')
  let page = await context.newPage()
  const at = async (path, width, height, theme = 'dark') => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ colorScheme: theme })
    await go(page, path)
  }
  const shot = name => page.screenshot({ path: shots + '/' + name + '.png', animations: 'disabled' })
  const overflow = []
  for (const [path, width, height, theme, name] of [
    ['/habilidades/',768,1024,'dark','skills-768'], ['/en/skills/soft-skills/',820,1180,'light','skills-en-soft-820'],
    ['/habilidades/',1024,768,'dark','skills-1024'], ['/habilidades/soft-skills/',1201,820,'light','skills-soft-1201'],
    ['/en/skills/',1440,900,'dark','skills-desktop'], ...skillRoutes.map(path => [path,1024,768,'dark']),
  ]) {
    await at(path, width, height, theme)
    if (name) await shot(name)
    const baseline = await page.evaluate(measure)
    const maxScroll = await page.evaluate(() => { window.scrollTo({ left: 3000, behavior: 'instant' }); return window.scrollX })
    const style = await page.addStyleTag({ content: '.skills-hero-orbit::after { content:none !important }' })
    const withoutPseudo = await page.evaluate(measure)
    await style.evaluate(element => element.remove())
    overflow.push({ path, width, height, baseline, withoutPseudo, maxScroll })
  }
  await save('orbit', overflow)

  const original = []
  for (const [path,width,height,name,label] of [
    ['/en/projects/',360,640,'projects-en-360','Technical details · HS Imãs'],
    ['/servicos/',820,1180,'services-pt-820','Virar card · Sites Institucionais'],
  ]) {
    await at(path,width,height)
    await shot(name)
    const baseline = await page.evaluate(measure)
    const button = page.getByRole('button', { name: label, exact: true })
    const card = path.includes('projects') ? page.locator('[data-showcase-slug="hs-imas"]') : page.getByRole('article', { name: 'Sites Institucionais', exact: true })
    const point = await button.evaluate(el => {
      const rect = el.getBoundingClientRect()
      const x = rect.left + rect.width / 2
      const y = rect.top + rect.height / 2
      return { x, y, hit: el.contains(document.elementFromPoint(x, y)), top: document.elementFromPoint(x, y)?.getAttribute('class') }
    })
    await page.touchscreen.tap(point.x, point.y)
    const assistantOpened = await page.locator('.portfolio-mascot__panel').evaluate(el => el.matches(':popover-open'))
    const flipped = await card.getAttribute('data-flipped')
    original.push({ path, width, height, label, point, baseline, assistantOpened, flipped })
  }
  await save('original-collisions', original)
  for (const [path,width,height,name,theme] of [
    ['/',390,844,'home-390','light'], ['/projetos/',390,844,'catalog-390','light'],
    ['/servicos/',1440,900,'services-desktop','dark'], ['/',1440,900,'home-desktop','light'],
  ]) {
    await at(path,width,height,theme)
    await shot(name)
  }

  await at('/projetos/',390,844,'light')
  await page.getByRole('button', { name: 'Assistente do portfólio' }).click()
  await shot('assistant-open')
  await page.keyboard.press('Escape')
  await page.locator('[data-showcase-slug="hs-imas"] .showcase-front [aria-haspopup="dialog"]').click()
  await page.locator('.project-expanded button.case-phone').waitFor()
  await shot('project-dialog')
  await page.keyboard.press('Escape')

  if (phase === 'after') {
    await context.close()
    context = await setup('light', true)
    page = await context.newPage()
    await at('/projetos/',390,844,'light')
    const mascot = page.getByRole('button', { name: 'Assistente do portfólio' })
    await mascot.tap()
    await page.getByRole('button', { name: 'Fechar assistente' }).tap()
    const flip = page.getByRole('button', { name: 'Detalhes técnicos · HS Imãs', exact: true })
    await flip.tap()
    const video = page.video()
    await context.close()
    const recordings = root + '/evidence/recordings'
    await mkdir(recordings, { recursive: true })
    await video.saveAs(recordings + '/mascote.webm')
  } else await context.close()
  await scrollCollisions()
}

async function scrollCollisions() {
  const context = await setup('dark')
  const page = await context.newPage()
  const scroll = []
  for (const [width, height, theme] of [[360,640,'dark'], [390,844,'light'], [820,1180,'dark'], [1024,768,'light'], [1440,900,'dark']]) {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ colorScheme: theme })
    for (const path of focusRoutes) {
      await go(page, path)
      for (const step of [0, .6, 1.3, 2, 3, 5, 99]) {
        await page.evaluate(({step,height}) => window.scrollTo({ top: Math.round(step * height), behavior: 'instant' }), {step,height})
        scroll.push({ path, width, height, step, ...await page.evaluate(measure) })
      }
    }
  }
  await save('scroll-collisions', { measurements: scroll.length, findings: scroll.filter(row => row.collisions.length) })
  await context.close()
}
try {
  if (task === 'diagnostics') await diagnostics()
  if (task === 'scroll') await scrollCollisions()
  if (task === 'matrix') await batches([
    ...routes.map((path,i) => ({ path, theme: i % 2 ? 'light' : 'dark', sizes: dimensions, kind: 'matrix' })),
    ...main.map(path => ({ path, theme: 'dark', sizes: [[1280,900],[1024,720],[853,600],[640,450],[320,225]], kind: 'reflow' })),
    ...main.map(path => ({ path, theme: 'light', sizes: [[320,568],[360,640],[390,844],[820,1180],[1024,768],[1440,900]], kind: 'theme' })),
  ])
  if (task === 'sweep') {
    const standard = Array.from({ length: 71 }, (_, i) => 320 + 16 * i)
    const breakpoints = [575,576,591,592,623,624,751,752,767,768,769,911,912,913,1007,1008,1023,1024,1087,1088,1199,1200,1201,1202,1279,1280,1281,1375,1376,1377]
    const granular = Array.from({ length: 435 }, (_, i) => 767 + i)
    await batches([...skillRoutes, '/', '/en/projects/', '/servicos/', '/en/contact/', '/sobre/trajetoria/'].map((path,i) => ({
      path, theme: i < 4 && [1,2].includes(i) ? 'light' : 'dark', kind: 'continuous',
      sizes: [...new Set([...standard, ...breakpoints, ...(i < 4 ? granular : [])])].sort((a,b) => a-b).map(width => [width,768]),
    })))
  }
  console.log(phase, task, results.length)
} finally { await browser.close() }
