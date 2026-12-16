import { devices, expect, test } from '@playwright/test'

const mobileSizes = [
  { width: 320, height: 568 }, { width: 360, height: 640 }, { width: 390, height: 844 },
  { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 844, height: 390 },
]

const locales = {
  pt: {
    home: '/', journey: '/sobre/trajetoria/', catalog: '/projetos/', hard: '/habilidades/', soft: '/habilidades/soft-skills/',
    store: '/servicos/', contact: '/contato/', resume: 'Baixar currículo', about: 'Sobre mim', overview: 'Visão geral',
    nav: { home: 'Início', about: 'Sobre', journey: 'Minha trajetória', projects: 'Projetos', catalog: 'Catálogo de projetos',
      skills: 'Habilidades', store: 'Serviços', contact: 'Contato' },
    projectsMenu: 'Opções de projetos', skillsMenu: 'Opções de habilidades', theme: 'Tema escuro', switchPath: '/en.html',
  },
  en: {
    home: '/en.html', journey: '/en/about/journey/', catalog: '/en/projects/', hard: '/en/skills/', soft: '/en/skills/soft-skills/',
    store: '/en/services/', contact: '/en/contact/', resume: 'Download résumé', about: 'About me', overview: 'Overview',
    nav: { home: 'Home', about: 'About', journey: 'My journey', projects: 'Projects', catalog: 'Project catalog',
      skills: 'Skills', store: 'Services', contact: 'Contact' },
    projectsMenu: 'Project options', skillsMenu: 'Skill options', theme: 'Dark theme', switchPath: '/',
  },
}

for (const [locale, labels] of Object.entries(locales)) {
  test(`AUD-NAV-001 · toque ativa links e dropdowns do menu em ${locale.toUpperCase()}`, async ({ browser, browserName, baseURL }) => {
    test.setTimeout(75000)
    const device = browserName === 'webkit' ? devices['iPhone 13'] : devices['Pixel 7']
    const context = await browser.newContext({
      ...device, baseURL, isMobile: browserName !== 'firefox', reducedMotion: 'reduce', colorScheme: 'light',
    })
    try {
      const page = await context.newPage()
      const nav = page.locator('#main-nav')
      const toggle = page.locator('.menu-toggle')
      const scenarios = [
        { from: labels.contact, name: labels.nav.home, path: `${labels.home}#home` },
        { from: labels.home, name: labels.about, menu: labels.nav.about, path: `${labels.home}#about` },
        { from: labels.home, name: labels.nav.journey, menu: labels.nav.about, path: labels.journey },
        { from: labels.contact, name: labels.nav.projects, path: `${labels.home}#portfolio` },
        { from: labels.home, name: labels.nav.catalog, menu: labels.projectsMenu, path: labels.catalog },
        { from: labels.store, name: labels.nav.skills, path: `${labels.home}#skills` },
        { from: labels.contact, name: labels.overview, menu: labels.skillsMenu, path: `${labels.home}#skills` },
        { from: labels.home, name: 'Hard Skills', menu: labels.skillsMenu, path: labels.hard },
        { from: labels.hard, name: 'Soft Skills', menu: labels.skillsMenu, path: labels.soft },
        { from: labels.home, name: labels.nav.store, path: labels.store },
        { from: labels.home, name: labels.nav.contact, path: labels.contact },
        { from: labels.journey, name: labels.nav.contact, path: labels.contact },
      ]
      for (const [index, scenario] of scenarios.entries()) {
        const viewport = mobileSizes[index % mobileSizes.length]
        await test.step(`${scenario.name} · ${viewport.width}×${viewport.height}`, async () => {
          await page.setViewportSize(viewport)
          await page.goto(scenario.from)
          await toggle.tap()
          await expect(nav).toHaveAttribute('data-open', 'true')
          if (scenario.menu) {
            const submenu = scenario.menu === labels.nav.about ? nav.locator('summary').filter({ hasText: labels.nav.about })
              : nav.locator(`summary[aria-label="${scenario.menu}"]`)
            await submenu.tap()
          }
          const target = scenario.menu ? nav.getByRole('link', { name: scenario.name, exact: true })
            : nav.locator(':scope > a, :scope > .header-dropdown > a').filter({ hasText: new RegExp(`^${scenario.name}$`) })
          await target.tap()
          await expect(page).toHaveURL(scenario.path)
          await expect(nav).toHaveAttribute('data-open', 'false')
          if (scenario.path.includes('#')) {
            const id = scenario.path.split('#')[1]
            await expect(page.locator(`#${id}`)).toBeFocused()
          }
          if (scenario.path === labels.contact) await expect(nav.locator('a[aria-current="page"]')).toHaveText(labels.nav.contact)
        })
      }
      await page.goto(labels.home)
      const resume = page.locator('.mobile-cv')
      await expect(resume).toBeVisible()
      const pdf = await page.request.get(await resume.evaluate(link => link.href))
      expect(pdf.ok()).toBe(true)
      expect(pdf.headers()['content-type']).toContain('application/pdf')
      await page.getByRole('radio', { name: labels.theme, exact: true }).check()
      await page.locator('.header-actions .language').tap()
      await expect(page).toHaveURL(labels.switchPath)
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    } finally {
      await context.close()
    }
  })
}

test('AUD-NAV-001 · Escape, clique fora, mouse e teclado mantêm foco e navegação', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const toggle = page.locator('.menu-toggle')
  const nav = page.locator('#main-nav')
  await toggle.press('Enter')
  await expect(nav.getByRole('link', { name: 'Início', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await toggle.click()
  await page.mouse.click(2, 1021)
  await expect(nav).toHaveAttribute('data-open', 'false')
  await toggle.click()
  await toggle.click()
  await expect(nav).toHaveAttribute('data-open', 'false')
  await toggle.press('Enter')
  await nav.getByRole('link', { name: 'Contato', exact: true }).press('Enter')
  await expect(page).toHaveURL('/contato/')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.locator('.main-nav summary').first().hover()
  await expect(nav.getByRole('link', { name: 'Minha trajetória' })).toBeVisible()
  await nav.getByRole('link', { name: 'Minha trajetória' }).click()
  await expect(page).toHaveURL('/sobre/trajetoria/')
})
