/* global document, window, getComputedStyle */
import { devices, expect, test } from '@playwright/test'

const skillsRoutes = ['/habilidades/', '/habilidades/soft-skills/', '/en/skills/', '/en/skills/soft-skills/']

async function geometry(page) {
  return page.evaluate(() => {
    const html = document.documentElement
    window.scrollTo({ left: 10000, behavior: 'instant' })
    return { width: html.clientWidth, documentWidth: html.scrollWidth, scrollX: window.scrollX }
  })
}

for (const [index, path] of skillsRoutes.entries()) {
  test(`AUD-MOB-001 · órbita e reflow em ${path}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: index % 2 ? 'light' : 'dark', reducedMotion: 'reduce' })
    await page.goto(path)
    const decoration = page.locator('.skills-hero-orbit')
    await expect(decoration).toBeVisible()
    expect(await decoration.evaluate(orbit => getComputedStyle(orbit, '::after').content)).toBe('""')

    for (const width of [320, 752, 767, 768, 820, 912, 1024, 1180, 1201, 1202, 1280, 1440]) {
      await page.setViewportSize({ width, height: 768 })
      const sample = await geometry(page)
      expect(sample.documentWidth, `documento em ${width} px`).toBeLessThanOrEqual(sample.width)
      expect(sample.scrollX).toBe(0)
    }

    const activeTab = page.getByRole('tab', { selected: true })
    await activeTab.focus()
    await expect(activeTab).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(activeTab).toBeFocused()
    await expect(page.getByRole('tabpanel')).toBeVisible()
  })
}

function hitPoints(locator) {
  return locator.evaluate(control => {
    const box = control.getBoundingClientRect()
    return [[.5,.5], [.3,.5], [.7,.5], [.5,.3], [.5,.7]].map(([a,b]) => {
      const x = box.left + box.width * a
      const y = box.top + box.height * b
      return { x, y, hit: control.contains(document.elementFromPoint(x, y)) }
    })
  })
}

for (const { path, width, height, label, cardLabel } of [
  { path: '/en/projects/', width: 360, height: 640, label: 'Technical details · HS Imãs', cardLabel: 'HS Imãs' },
  { path: '/servicos/', width: 820, height: 1180, label: 'Virar card · Sites Institucionais', cardLabel: 'Sites Institucionais' },
]) {
  test(`AUD-MOB-002 · toque real no controle visível · ${label}`, async ({ browser, browserName, baseURL }) => {
    const device = browserName === 'webkit'
      ? devices[width >= 768 ? 'iPad Pro 11' : 'iPhone 13']
      : devices[width >= 768 ? 'Galaxy Tab S9' : 'Pixel 7']
    const context = await browser.newContext({
      ...device, baseURL, isMobile: browserName !== 'firefox', viewport: { width, height },
      colorScheme: 'dark', reducedMotion: 'reduce',
    })
    try {
      const page = await context.newPage()
      await page.goto(path)
      await expect(page.locator('.portfolio-loading-screen')).toBeHidden()
      const card = page.getByRole('article', { name: cardLabel, exact: true })
      const flip = card.getByRole('button', { name: label, exact: true })
      await expect(flip).toBeInViewport()
      await expect.poll(async () => (await hitPoints(flip)).every(point => point.hit)).toBe(true)
      const [center] = await hitPoints(flip)
      expect(await page.evaluate(() => window.scrollY)).toBe(0)
      await page.touchscreen.tap(center.x, center.y)
      await expect(card).toHaveAttribute('data-flipped', 'true')
      await expect(page.locator('.portfolio-mascot__panel')).toBeHidden()

      await page.setViewportSize({ width: 390, height: 844 })
      const back = card.getByRole('button', { name: /Voltar à frente|Show front/ })
      await back.evaluate(button => button.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await page.evaluate(() => new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))))
      await expect(card).toHaveAttribute('data-flipped', 'true')
      await expect.poll(async () => (await hitPoints(back)).every(point => point.hit)).toBe(true)
      const [backCenter] = await hitPoints(back)
      await page.touchscreen.tap(backCenter.x, backCenter.y)
      await expect(card).toHaveAttribute('data-flipped', 'false')

      const mascot = page.getByRole('button', { name: /Assistente do portfólio|Portfolio assistant/ })
      await mascot.tap()
      const panel = page.locator('.portfolio-mascot__panel')
      await expect(panel).toBeVisible()
      await expect(panel.getByRole('button', { name: /Fechar assistente|Close assistant/ })).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(panel).toBeHidden()
    } finally {
      await context.close()
    }
  })
}

test('AUD-MOB-002 · dock em fluxo, modo flutuante e hierarquia de diálogos', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.route('https://www.hsimas.com/**', route => route.fulfill({ contentType: 'text/html', body: '<h1>Prévia HS Imãs</h1>' }))
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/projetos/')
  await expect(page.locator('.portfolio-loading-screen')).toBeHidden()
  const launcher = page.getByRole('button', { name: 'Assistente do portfólio' })
  const dockedLauncher = page.locator('.portfolio-mascot__launcher--docked')
  const panel = page.locator('.portfolio-mascot__panel')
  for (const [width, height] of [[320,568],[568,320],[820,1180],[912,768],[1024,768],[1280,720],[1376,900],[1440,900]]) {
    await page.setViewportSize({ width, height })
    await expect(launcher).toHaveCount(1)
    await expect(launcher).toBeInViewport()
    const header = page.locator('.site-header')
    const state = await geometry(page)
    expect(state.documentWidth, `largura em ${width} px`).toBeLessThanOrEqual(state.width)
    const docked = width <= 1376
    expect(await header.getByRole('button', { name: 'Assistente do portfólio' }).count()).toBe(docked ? 1 : 0)
    const box = await launcher.boundingBox()
    if (docked) expect(box.y + box.height).toBeLessThanOrEqual((await header.boundingBox()).height)
    else expect(box.y).toBeGreaterThan(height / 2)
    expect((await hitPoints(launcher)).every(point => point.hit)).toBe(true)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await launcher.press('Space')
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(launcher).toBeFocused()

  const openMenu = page.getByRole('button', { name: 'Abrir menu' })
  await openMenu.click()
  await expect(openMenu.or(page.getByRole('button', { name: 'Fechar menu' }))).toHaveAttribute('aria-expanded', 'true')
  expect((await hitPoints(launcher)).every(point => point.hit)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(openMenu).toBeFocused()

  const opener = page.locator('[data-showcase-slug="hs-imas"] .showcase-front [aria-haspopup="dialog"]')
  await opener.click()
  const dialog = page.locator('.project-expanded')
  await expect(dialog).toBeVisible()
  await dockedLauncher.focus()
  await expect(dockedLauncher).not.toBeFocused()
  const preview = dialog.locator('button.case-phone')
  await preview.click()
  await expect(page.locator('iframe[title]')).toBeVisible()
  await dockedLauncher.focus()
  await expect(dockedLauncher).not.toBeFocused()
  await page.keyboard.press('Escape')
  await expect(preview).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()

  await page.setViewportSize({ width: 912, height: 1368 })
  await page.goto('/en/projects/')
  const skills = page.locator('#main-nav').getByRole('link', { name: 'Skills', exact: true })
  expect(await skills.evaluate(link => link.clientWidth >= 24 && link.scrollWidth <= link.clientWidth)).toBe(true)
})

test('AUD-MOB-003 · menu em paisagem mantém o último link alcançável com submenu aberto', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/projetos/')
  const nav = page.locator('#main-nav')
  await page.getByRole('button', { name: 'Abrir menu' }).click()
  await nav.locator('summary').first().click()
  const contact = nav.getByRole('link', { name: 'Contato', exact: true })
  expect(await nav.evaluate(menu => menu.getBoundingClientRect().bottom)).toBeLessThanOrEqual(320)
  expect(await nav.evaluate(menu => menu.scrollHeight > menu.clientHeight)).toBe(true)
  const box = await nav.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(0, 420)
  await expect.poll(async () => (await hitPoints(contact)).every(point => point.hit)).toBe(true)
  await contact.click()
  await expect(page).toHaveURL('/contato/')
})
