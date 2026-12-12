/* global document, window, console, URL, getComputedStyle */
import { writeFile, access } from 'node:fs/promises'
import { chromium, firefox, webkit, devices } from '@playwright/test'

const root = 'docs/audits/portfolio-11'
const base = 'http://127.0.0.1:4597'
const result = {}
async function run(name, audit) {
  try { result[name] = await audit() }
  catch (error) { result[name] = { error: error.message } }
  console.log(name, JSON.stringify(result[name]).slice(0, 230))
}
const shot = (page, name) => page.screenshot({ path: root + '/evidences/screenshots/' + name + '.png', timeout: 7000 })
const oldChrome = 'C:/Program Files/Google/Chrome Dev/Application/chrome.exe'

for (const [name, engine, options, device] of [
  ['edge', chromium, { channel: 'msedge' }, devices['Pixel 7']],
  ['chromium', chromium, {}, devices['Pixel 7']],
  ['firefox', firefox, {}, { hasTouch:true, viewport:{ width:390, height:844 } }],
  ['webkit', webkit, {}, devices['iPhone 13']],
  ['chrome-dev', chromium, { executablePath: oldChrome }, devices['Pixel 7']],
]) {
  await run('menu-' + name, async () => {
    if (name === 'chrome-dev') await access(oldChrome)
    const browser = await engine.launch(options)
    const page = await browser.newPage({ ...device, reducedMotion: 'reduce' })
    page.setDefaultTimeout(4500)
    const outcomes = []
    try {
      for (const method of ['tap','click','keyboard','footer']) {
        await page.goto(base + '/')
        if (method !== 'footer') {
          await page.locator('.menu-toggle').tap()
          await page.waitForFunction(() => document.querySelector('#main-nav').dataset.open === 'true')
        }
        await page.evaluate(() => {
          window.__auditEvents = []
          const record = event => window.__auditEvents.push({ type: event.type, name: event.target.textContent?.trim().slice(0, 50),
            related: event.relatedTarget?.textContent?.trim().slice(0, 50) ?? null, open: document.querySelector('#main-nav')?.dataset.open })
          for (const kind of ['pointerdown','focusout','blur','touchstart','touchend','pointerup','click']) document.addEventListener(kind, record, true)
        })
        const target = page.locator(method === 'footer' ? 'footer nav' : '#main-nav').getByRole('link', { name: 'Contato', exact: true })
        if (name === 'webkit' && method === 'tap') await shot(page, 'AUD-NAV-001-webkit-menu-aberto')
        if (method === 'tap' || method === 'footer') await target.tap()
        else if (method === 'click') await target.click()
        else await target.press('Enter')
        await page.waitForTimeout(350)
        const outcome = { method, url: new URL(page.url()).pathname, open: await page.locator('#main-nav').getAttribute('data-open'),
          events: await page.evaluate(() => window.__auditEvents || []) }
        if (name === 'webkit' && method === 'tap') await shot(page, 'AUD-NAV-001-webkit-apos-toque')
        outcomes.push(outcome)
      }
      return { version: browser.version(), outcomes }
    } finally { await browser.close() }
  })
}

const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion:'reduce', colorScheme:'dark' })
  page.setDefaultTimeout(6000)
  await run('catalog-search-and-filters', async () => {
    await page.goto(base + '/projetos/')
    const search = page.getByRole('searchbox')
    const cards = page.locator('[data-showcase-slug]')
    const queries = {}
    for (const query of ['HS Imãs','hs imãs','  HS IMÃS  ','hs imas','  HS IMAS  ','Massa','odonto','__ausente__']) {
      await search.fill(query)
      queries[query] = await cards.count()
      if (query === 'hs imas') await shot(page, 'AUD-FUN-001-busca-sem-acento')
    }
    await search.fill('')
    await page.locator('.showcase-advanced summary').click()
    const individual = {}
    for (const field of await page.locator('.catalog-controls select').all()) {
      const values = await field.locator('option').evaluateAll(opts => opts.map(opt => [opt.value,opt.text]))
      const name = await field.evaluate(el => el.labels[0].firstChild.textContent.trim())
      individual[name] = []
      for (const [value,label] of values) {
        await field.selectOption(value)
        individual[name].push({ value, label, cards: await cards.evaluateAll(items => items.map(el => el.dataset.showcaseSlug)) })
      }
      await field.selectOption(values[0][0])
    }
    await page.getByRole('button', { name: 'IA & Automação', exact:true }).click()
    await page.getByLabel('Tecnologia', { exact:false }).selectOption('React')
    const combined = await cards.evaluateAll(items => items.map(el => el.dataset.showcaseSlug))
    await page.getByRole('button', { name:'Limpar filtros' }).click()
    const reset = await cards.count()
    return { queries, individual, combined, reset }
  })
  await run('skip-404-and-english-error', async () => {
    const result = []
    for (const path of ['/endereco-ausente/', '/en/unknown-audit/']) {
      const response = await page.goto(base + path)
      const lang = await page.locator('html').getAttribute('lang')
      await page.keyboard.press('Tab')
      const active = await page.locator(':focus').evaluate(a => ({ text:a.textContent, href:a.href }))
      await page.keyboard.press('Enter')
      await page.waitForTimeout(250)
      result.push({ path, status:response.status(), lang, active, after:new URL(page.url()).pathname, hash:new URL(page.url()).hash,
        focus:await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName) })
    }
    await shot(page, 'AUD-NAV-002-404-idioma-foco')
    return result
  })
  await run('skills-overflow-cause', async () => {
    const samples = []
    for (const path of ['/habilidades/','/habilidades/soft-skills/','/en/skills/','/en/skills/soft-skills/']) {
      await page.setViewportSize({ width:1024,height:768 })
      await page.goto(base + path)
      const diagnostic = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth
        const far = [...document.querySelectorAll('main *')].flatMap(el => {
          const r = el.getBoundingClientRect()
          return r.right - viewport > 1 ? [[el.tagName, el.className, r.right - viewport, getComputedStyle(el).overflow]] : []
        }).slice(0,8)
        window.scrollTo(999,0)
        return { viewport, overflow:document.documentElement.scrollWidth - viewport, actualScroll:window.scrollX, far }
      })
      samples.push({ path, ...diagnostic })
      if (path === '/habilidades/') await shot(page, 'AUD-MOB-001-hard-skills-1024')
    }
    return samples
  })
  await run('mascot-overlap', async () => {
    const checks = []
    for (const [path,width,height] of [['/en/projects/',360,640],['/projetos/',375,667],['/servicos/',820,1180],['/contato/',390,844]]) {
      await page.setViewportSize({ width,height })
      await page.goto(base + path)
      const overlap = await page.evaluate(() => [...document.querySelectorAll('main :is(a,button,input,select,textarea,summary)')].flatMap(el => {
        const b = el.getBoundingClientRect(), x = b.x+b.width/2, y = b.y+b.height/2
        if (!b.width || !b.height || y < 72 || y >= window.innerHeight || x < 0 || x >= window.innerWidth || el.closest('[inert]')) return []
        const top = document.elementFromPoint(x,y)
        return top?.closest('.portfolio-mascot') && !el.contains(top)
          ? [{ label:el.getAttribute('aria-label') || el.labels?.[0]?.firstChild.textContent.trim() || el.textContent.trim() || el.tagName, x,y }]
          : []
      }))
      checks.push({ path,width,height,overlap })
      if (overlap.length) await shot(page, 'AUD-MOB-002-mascote-' + width)
    }
    return checks
  })
  await run('contact-language-and-theme', async () => {
    await page.setViewportSize({ width:390,height:844 })
    await page.goto(base + '/contato/?reason=quote&subject=Essencial#contact-form')
    await page.waitForFunction(() => document.querySelector('#contact-service')?.value === 'Essencial')
    const before = await page.locator('#contact-service').inputValue()
    await page.getByRole('radio', { name:'Tema claro' }).check()
    await page.locator('.header-actions .language').click()
    const during = { url: page.url(), selected:await page.locator('#contact-service').inputValue(), theme:await page.locator('html').getAttribute('data-theme') }
    await shot(page, 'AUD-I18N-001-orcamento-ao-trocar-idioma')
    await page.goto(base + '/en/contact/?reason=quote&subject=Essencial#contact-form')
    await page.waitForFunction(() => document.querySelector('#contact-service')?.value === 'Essential')
    const explicit = await page.locator('#contact-service').inputValue()
    for (const name of [/project in mind/, /professional opportunity/, /Something else/]) {
      await page.locator('.contact-intents').getByRole('radio', { name }).check()
      await page.locator('#contact-form-title').scrollIntoViewIfNeeded()
      await shot(page,'contact-en-' + name.source.replaceAll(' ','-').toLowerCase())
    }
    return { before, during, explicit }
  })
  await run('odontoflow-booking', async () => {
    await page.goto(base + '/projects/odontoflow/')
    await page.getByRole('button', { name:'Agendar avaliação' }).first().click()
    const dialog = page.locator('.booking-dialog')
    const disabled = await dialog.getByRole('button',{name:/Confirmar/}).isDisabled()
    await dialog.locator('[name=day]').first().check()
    await dialog.locator('[name=time]').first().check()
    await dialog.getByRole('button',{name:/Confirmar/}).click()
    const confirmation = await dialog.locator('.booking-success h3').textContent()
    await shot(page, 'odontoflow-agendamento-simulado')
    await page.keyboard.press('Escape')
    return { disabled, confirmation, closed:!await dialog.isVisible() }
  })
  await run('pricing-in-catalog-and-details', async () => {
    await page.setViewportSize({ width:1440,height:900 })
    const all = []
    for (const route of ['/servicos/', '/en/services/']) {
      await page.goto(base + route)
      await page.locator('.store-expand-button').click()
      const plans = await page.locator('.store-plan').evaluateAll(items => items.map(item => item.textContent.match(/R\$[\s\u00a0]*[\d.,]+/g) || []))
      const rows = []
      for (const card of await page.locator('.store-card').all()) {
        const label = await card.getAttribute('aria-label')
        const price = await card.locator('.showcase-front .store-price').textContent()
        await card.locator('.showcase-front [aria-haspopup="dialog"]').click()
        const dialog = page.locator('.service-expanded')
        await dialog.locator('.store-price').first().waitFor()
        const expanded = await dialog.locator('.store-price').first().textContent()
        rows.push({ label, front:price, expanded, matches:price === expanded })
        await page.keyboard.press('Escape')
        await dialog.waitFor({ state:'hidden' })
      }
      all.push({ route, rows, plans })
    }
    return all
  })
} finally {
  await browser.close()
  await writeFile(root + '/data/reproductions.json', JSON.stringify(result, null, 2))
}
