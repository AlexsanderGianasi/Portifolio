/* global console, document, window, getComputedStyle, URL, performance */
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { chromium, firefox, webkit, devices } from '@playwright/test'

const root = 'docs/audits/portfolio-11'
const base = 'http://127.0.0.1:4597'
const pages = ['/', '/sobre/', '/sobre/trajetoria/', '/projetos/', '/projetos/hs-imas/', '/projetos/hs-imas/tecnica/', '/habilidades/', '/habilidades/soft-skills/', '/servicos/', '/servicos/landing-pages/', '/contato/', '/endereco-ausente/']
const projects = ['hs-imas', 'odontoflow', 'bella-massa']
const results = []
const accessibility = []
const motion = []
const engineErrors = []
const screenshot = (page, name) => page.screenshot({ path: root + '/evidences/screenshots/' + name + '.png', timeout: 6000 })
const goto = (page, path) => page.goto(base + path, { waitUntil: 'domcontentloaded', timeout: 10000 })
const tags = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']
const axePath = join(tmpdir(), 'portfolio-11-tools', 'node_modules', 'axe-core', 'axe.min.js')

async function scenario(name, engine, run, page) {
  try {
    const details = await run()
    results.push({ name, engine, status: 'pass', details })
  } catch (error) {
    let evidence
    if (page) {
      const key = name.replace(/[^a-z0-9-]+/gi, '-').toLowerCase()
      try { await screenshot(page, 'scenario-' + engine + '-' + key); evidence = 'scenario-' + engine + '-' + key + '.png' }
      catch { /* No image is available for this state. */ }
    }
    results.push({ name, engine, status: 'fail', error: error.message, evidence })
  }
  console.log(engine, results.at(-1).status, name)
}

async function configure(context) {
  await context.route('**/*', route => {
    const origin = new URL(route.request().url()).origin
    return origin === base ? route.continue() : route.abort()
  })
}

async function openCatalog(page, slug) {
  const card = page.locator('[data-showcase-slug="' + slug + '"]')
  await card.locator('.showcase-front [aria-haspopup="dialog"]').click()
  return page.locator('.project-expanded')
}

async function scanAxe(page, id) {
  await page.addScriptTag({ path: axePath })
  const result = await page.evaluate(async tags => {
    const scan = await window.axe.run({ runOnly: { type: 'tag', values: tags } })
    return { version: scan.testEngine.version, passes: scan.passes.length, incomplete: scan.incomplete.map(item => item.id),
      violations: scan.violations.map(rule => ({ id: rule.id, impact: rule.impact, description: rule.description, tags: rule.tags, nodes: rule.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) })) }
  }, tags)
  accessibility.push({ id, url: new URL(page.url()).pathname, ...result })
}

// Browser engagement is local. Requests to the form provider are handled by the existing mock tests.
for (const [engine, launcher, options, device] of [
  ['edge',chromium,{ channel: 'msedge' },null],
  ['chromium',chromium,{},devices['Pixel 7']],
  ['firefox',firefox,{},null],
  ['webkit',webkit,{},devices['iPhone 13']],
  ['chrome',chromium,{ channel: 'chrome' },null],
]) {
  let browser
  try { browser = await launcher.launch(options) }
  catch (error) {
    results.push({ name: 'launch', engine, status: 'unavailable', error: error.message })
    continue
  }
  const context = await browser.newContext({ ...device, viewport: device?.viewport ?? { width: 1440, height: 900 }, colorScheme: 'light', reducedMotion: 'reduce' })
  await configure(context)
  const page = await context.newPage()
  page.setDefaultTimeout(4500)
  page.on('pageerror', error => engineErrors.push({ engine, route: new URL(page.url()).pathname, error: error.message }))
  const navContact = page.locator('#main-nav > a').filter({ hasText: /^(Contato|Contact)$/ })
  for (const path of pages) {
    await scenario('navigate ' + path, engine, async () => {
      const response = await goto(page, path)
      assert.equal(response.status(), path === '/endereco-ausente/' ? 404 : 200)
      await page.locator('main h1').first().waitFor()
      if (!path.includes('ausente')) {
        if (await page.locator('.menu-toggle').isVisible()) await page.locator('.menu-toggle').click()
        await navContact.click()
        await page.waitForURL('**/contato/')
        assert.match(await page.locator('main h1').textContent(), /Grandes ideias/)
      }
      return { status: response.status(), version: browser.version(), emulation: device ? engine === 'webkit' ? 'iPhone 13' : 'Pixel 7' : 'desktop Windows' }
    }, page)
  }
  await scenario('catalog, active focus and shared drafts', engine, async () => {
    await goto(page, '/projetos/')
    const search = page.getByRole('searchbox')
    await search.fill('HS IMAS')
    assert.equal(await page.locator('.showcase-card').count(), 1)
    const dialog = await openCatalog(page, 'hs-imas')
    await dialog.getByRole('heading', { name: 'HS Imãs', level: 1 }).waitFor()
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await goto(page, '/contato/')
    await page.getByLabel('Nome', { exact: true }).fill('Teste local')
    await page.getByRole('radio', { name: /oportunidade profissional/ }).check()
    assert.equal(await page.getByLabel('Nome', { exact: true }).inputValue(), 'Teste local')
  }, page)
  await context.close()
  await browser.close()
}

const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const [theme, width, height] of [['dark', 1440, 900], ['light', 390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: 'reduce', hasTouch: width === 390 })
    await configure(context)
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    for (const path of [...pages, '/en/contact/', '/en/services/', '/projects/odontoflow/', '/projects/padaria/']) {
      await scenario('axe and keyboard ' + path + ' ' + theme, 'edge', async () => {
        await goto(page, path)
        const id = (path === '/' ? 'home' : path.replace(/[^a-z0-9]+/g, '-')) + '-' + theme
        await scanAxe(page, id)
        if (path.startsWith('/projects/')) return { skipLink: 'demo independent' }
        await page.keyboard.press('Tab')
        const focused = await page.locator(':focus').first().textContent()
        assert.match(focused, /Pular|Skip/)
        await page.keyboard.press('Enter')
        const focus = await page.evaluate(() => ({ id: document.activeElement.id, y: Math.round(window.scrollY) }))
        assert.equal(focus.id, 'main')
        await page.keyboard.press('Tab')
        await page.keyboard.press('Shift+Tab')
        return { focus }
      }, page)
    }
    for (const route of ['/servicos/', '/en/services/']) {
      await scenario('faces of all 11 services ' + route + ' ' + theme, 'edge', async () => {
        await goto(page, route)
        await page.locator('.store-expand-button').click()
        assert.equal(await page.locator('.store-card').count(), 11)
        const cards = await page.locator('.store-card').evaluateAll(items => items.map(card => ({
          name: card.getAttribute('aria-label'),
          faces: [...card.querySelectorAll('.store-card-face')].map(face => {
            const box = face.getBoundingClientRect()
            return { excess: [face.scrollWidth - face.clientWidth, face.scrollHeight - face.clientHeight],
              overflow: getComputedStyle(face).overflowY,
              controls: [...face.querySelectorAll('.store-card-actions a')].map(a => {
                const bounds = a.getBoundingClientRect()
                return { width: Math.round(bounds.width), height: Math.round(bounds.height), outside: bounds.bottom > box.bottom + 1 }
              }) }
          }),
        })))
        assert.equal(cards.filter(card => card.faces.some(face => Math.max(...face.excess) > 1 || face.overflow === 'auto' || face.controls.some(button => button.outside))).length, 0, JSON.stringify(cards))
        const first = page.locator('.store-card').first()
        await first.scrollIntoViewIfNeeded()
        await screenshot(page, 'service-front-' + theme + '-' + width)
        await first.locator('.showcase-front .showcase-flip').press('Enter')
        await screenshot(page, 'service-back-' + theme + '-' + width)
        await first.locator('.showcase-back [aria-haspopup="dialog"]').click()
        const dialog = page.locator('.service-expanded')
        await dialog.getByRole('tab').first().waitFor()
        await screenshot(page, 'service-dialog-' + theme + '-' + width)
        await scanAxe(page, 'service-dialog-' + theme + '-' + width + '-' + route.replaceAll('/', ''))
        await page.keyboard.press('Escape')
        await dialog.waitFor({ state: 'hidden' })
        return cards
      }, page)
    }
    await context.close()
  }

  const motionContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', reducedMotion: 'no-preference',
    recordVideo: { dir: root + '/evidences/recordings', size: { width: 960, height: 600 } } })
  await configure(motionContext)
  const motionPage = await motionContext.newPage()
  motionPage.setDefaultTimeout(6500)
  await goto(motionPage, '/projetos/')
  for (const slug of projects) {
    await scenario('flip and expansion phases ' + slug, 'edge', async () => {
      const card = motionPage.locator('[data-showcase-slug="' + slug + '"]')
      await card.locator('.showcase-front .showcase-flip').press('Enter')
      await card.locator('.showcase-back .showcase-flip').waitFor()
      await screenshot(motionPage, slug + '-back')
      await card.locator('.showcase-back .showcase-flip').press('Enter')
      const cardFront = card.locator('.showcase-front [aria-haspopup="dialog"]')
      await cardFront.waitFor()
      await screenshot(motionPage, slug + '-front')
      const dialog = await openCatalog(motionPage, slug)
      await dialog.waitFor()
      await dialog.evaluate(el => el.getAnimations({ subtree: true }).filter(track => track.effect.getTiming().duration === 420).forEach(track => track.pause()))
      const samples = []
      for (const percent of [0,25,50,75,100]) {
        samples.push(await dialog.evaluate((el, percent) => {
          el.getAnimations({ subtree: true }).filter(track => track.effect.getTiming().duration === 420).forEach(track => { track.currentTime = 420 * percent / 100 })
          const frame = el.querySelector('.project-window').getBoundingClientRect()
          const hero = el.querySelector('.showcase-detail-hero')
          return { percent, width: Math.round(frame.width), top: Math.round(frame.top), right: Math.round(frame.right),
            hero: hero ? getComputedStyle(hero).visibility : null, clips: getComputedStyle(el.querySelector('.project-window-clip')).overflow }
        }, percent))
        await screenshot(motionPage, slug + '-expand-' + percent)
      }
      await dialog.evaluate(el => el.getAnimations({ subtree: true }).filter(track => track.playState === 'paused').forEach(track => track.finish()))
      await dialog.getByRole('heading', { level: 1 }).waitFor()
      assert.ok(samples[4].width > samples[0].width)
      motion.push({ slug, samples })
      await scanAxe(motionPage, 'project-dialog-' + slug)
      await motionPage.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      await cardFront.focus()
      await openCatalog(motionPage, slug)
      await motionPage.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      assert.ok(await cardFront.evaluate(el => document.activeElement === el))
      return samples
    }, motionPage)
    if (await motionPage.locator('.project-expanded').count()) await goto(motionPage, '/projetos/')
  }
  await scenario('filter variants and no results', 'edge', async () => {
    const search = motionPage.getByRole('searchbox')
    await goto(motionPage, '/projetos/')
    const counts = {}
    for (const query of ['HS Imãs','hs imas','  HS IMAS  ','Massa','odonto','__auditoria_sem_resultado__']) {
      await search.fill(query)
      counts[query] = await motionPage.locator('.showcase-card').count()
    }
    assert.deepEqual(Object.values(counts), [1,1,1,1,1,0])
    await screenshot(motionPage, 'catalog-no-results')
    await search.fill('')
    for (const field of await motionPage.locator('.project-catalog select, .project-filters select, main select').all()) {
      const options = await field.locator('option').evaluateAll(items => items.map(el => el.value))
      const name = await field.evaluate(el => el.name || el.id || el.labels?.[0]?.textContent.trim())
      counts[name] = {}
      for (const option of options) {
        await field.selectOption(option)
        counts[name][option] = await motionPage.locator('.showcase-card').count()
      }
      if (options.length) await field.selectOption(options[0])
    }
    return counts
  }, motionPage)
  await scenario('ten journey chapters and wheel duration', 'edge', async () => {
    await goto(motionPage, '/sobre/trajetoria/')
    const stage = motionPage.locator('[data-journey-stage]')
    const active = motionPage.locator('[data-journey-active]')
    const chapters = await motionPage.locator('.journey-index [data-journey-link]').evaluateAll(links => links.map(link => link.dataset.journeyLink))
    assert.equal(chapters.length, 10)
    for (const chapter of chapters) {
      await goto(motionPage, '/sobre/trajetoria/#' + chapter)
      await motionPage.waitForFunction(key => document.querySelector('[data-journey-active]')?.getAttribute('data-journey-frame') === key, chapter)
      await screenshot(motionPage, 'journey-' + chapter)
    }
    await goto(motionPage, '/sobre/trajetoria/#' + chapters[0])
    await active.waitFor()
    await motionPage.mouse.move(680,690)
    const start = performance.now()
    await motionPage.mouse.wheel(0, 130)
    await stage.locator('[data-journey-active][data-journey-frame="' + chapters[1] + '"]').waitFor()
    const elapsed = performance.now() - start
    assert.ok(elapsed >= 1500 && elapsed <= 3000, elapsed)
    await motionPage.emulateMedia({ reducedMotion: 'reduce' })
    await motionPage.locator('[data-cinematic]').waitFor({ state: 'detached' })
    return { chapters, elapsed: Math.round(elapsed) }
  }, motionPage)
  await scenario('theme, language, contact states and header dropdown', 'edge', async () => {
    await goto(motionPage, '/')
    await motionPage.locator('.about-nav-toggle summary').hover()
    await screenshot(motionPage, 'home-about-dropdown')
    await motionPage.getByRole('radio', { name: 'Tema claro' }).check()
    const link = motionPage.locator('.header-actions .language')
    await link.click()
    await motionPage.waitForURL('**/en.html')
    assert.equal(await motionPage.locator('html').getAttribute('lang'), 'en')
    assert.equal(await motionPage.locator('html').getAttribute('data-theme'), null)
    await goto(motionPage, '/en/contact/')
    for (const name of [/project in mind/, /professional opportunity/, /Something else/]) {
      await motionPage.locator('.contact-intents').getByRole('radio', { name }).check()
      await motionPage.locator('#contact-form').scrollIntoViewIfNeeded()
      await screenshot(motionPage, 'contact-intent-' + name.source.replaceAll(' ', '-').toLowerCase() + '-light-en')
    }
  }, motionPage)

  const video = motionPage.video()
  await motionContext.close()
  const recording = await video?.path()
  await writeFile(root + '/data/recording-index.json', JSON.stringify({ main: recording?.split(/[\\/]/).at(-1),
    contains: ['project flip','project expansion','journey chapters','theme','language','contact intents'] }, null, 2))
} finally {
  await browser.close()
  await writeFile(root + '/data/interaction-tests.json', JSON.stringify({ results, engineErrors }, null, 2))
  await writeFile(root + '/data/axe.json', JSON.stringify(accessibility, null, 2))
  await writeFile(root + '/data/motion-samples.json', JSON.stringify(motion, null, 2))
}
