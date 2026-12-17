/* global document, window */
import { expect, test } from '@playwright/test'

test('Projetos e Habilidades mantêm navegação e conteúdo com fonte ampliada', async ({ page }) => {
  test.setTimeout(80_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const path of ['/projetos/', '/en/projects/', '/habilidades/', '/en/skills/', '/habilidades/soft-skills/', '/en/skills/soft-skills/']) {
    for (const [width, scale] of [[320, 100], [320, 200], [390, 150], [640, 200], [820, 200], [1280, 200]]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path)
      await page.addStyleTag({ content: `html { font-size: ${scale}% }` })
      await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${path} at ${width}px and ${scale}%`).toBeLessThanOrEqual(1)
      await expect(page.locator('header .wordmark')).toBeVisible()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      if (path.includes('projetos') || path.includes('projects')) {
        const sizing = await page.locator('.catalog-controls').evaluate(controls => {
          const input = controls.querySelector('input[type="search"]')
          const sort = controls.querySelector('select')
          const style = window.getComputedStyle(input)
          return { search: input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
            sort: sort.closest('label').clientWidth, select: sort.clientWidth }
        })
        expect(sizing.search, `largura para digitar em ${path} a ${width}px / ${scale}%`).toBeGreaterThan(40)
        expect(sizing.sort + 2).toBeGreaterThanOrEqual(sizing.select)
        expect(sizing.select).toBeGreaterThan(60)
      }
      if (width === 320 && scale === 200) {
        const menu = page.locator('.menu-toggle')
        await menu.focus()
        await page.keyboard.press('Enter')
        await expect(menu).toHaveAttribute('aria-expanded', 'true')
        await expect(page.getByRole('navigation').first()).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(menu).toBeFocused()
      }
    }
  }
})

for (const [path, notice] of [['/contato/', /envio pelo formulário está indisponível/], ['/en/contact/', /Form delivery is unavailable/],
  ['/servicos/', /envio pelo formulário está indisponível/], ['/en/services/', /Form delivery is unavailable/]]) {
  test(`@disabled-contact aviso e canais diretos em ${path}`, async ({ page, browser }) => {
    const target = path.includes('contat') || path.includes('contact') ? `${path}?reason=quote&subject=Essencial#contact-form` : path
    const off = process.env.PORTFOLIO_CONTACT === 'off'
    const route = 'https://api.emailjs.com/**'
    let attempts = 0
    await page.route(route, request => { attempts++; return request.abort() })
    await page.goto(target)
    if (target === path) await page.locator('#store-quote-form > summary').click()
    const form = page.locator('#contact-form')
    if (!off) {
      await expect(form.locator('#contact-privacy')).toBeVisible()
      await expect(form.locator('[type="submit"]')).toBeEnabled()
      return
    }
    await expect(form.locator('#contact-unavailable')).toHaveText(notice)
    await expect(form.locator('[type="submit"]')).toBeDisabled()
    await expect(form.locator('[name="name"]')).not.toBeEditable()
    await expect(form.locator('[name="message"]')).not.toBeEditable()
    await expect(form.getByRole('link', { name: path.startsWith('/en/') ? 'Send an email' : 'Enviar e-mail' })).toHaveAttribute('href', /^mailto:/)
    await expect(form.locator('.contact-unavailable a[href^="https://wa.me/"]')).toBeVisible()
    expect(await form.evaluate(element => element.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })))).toBe(false)
    expect(attempts).toBe(0)
    if (target !== path) {
      await expect(form.locator('[name="subject"]')).not.toHaveValue('')
      await expect(form.locator('.contact-unavailable a[href^="mailto:"]')).toHaveAttribute('href', /\?subject=/)
      await page.locator('[name="contact-intent"][value="other"]').check()
      await expect(form.locator('[name="reason"]')).toHaveValue('other')
      await page.locator('[name="contact-intent"][value="project"]').check()
      await expect(form.locator('[name="subject"]')).not.toHaveValue('')
    }
    const staticContext = await browser.newContext({ javaScriptEnabled: false })
    try {
      const staticPage = await staticContext.newPage()
      await staticPage.goto(page.url())
      if (target === path) await staticPage.locator('#store-quote-form > summary').click()
      await expect(staticPage.locator('#contact-unavailable')).toHaveText(notice)
      await expect(staticPage.locator('#contact-form [type="submit"]')).toBeDisabled()
    } finally { await staticContext.close() }
  })
}

test('Bella Massa apresenta o título e as ações ainda no HTML estático', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  try {
    const page = await context.newPage()
    await page.goto('/projects/padaria/')
    await expect(page.locator('#inicio h1')).toHaveCSS('opacity', '1')
    await expect(page.locator('#inicio div:has(> a[href="#cardapio"])')).toHaveCSS('opacity', '1')
  } finally { await context.close() }
})
