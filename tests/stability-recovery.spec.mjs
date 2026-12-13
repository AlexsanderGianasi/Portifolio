import { expect, test } from '@playwright/test'

const errors = [
  { path: '/endereco-ausente/', lang: 'pt-BR', heading: 'Página não encontrada.', skip: 'Pular para o conteúdo', home: 'Voltar ao início', homePath: '/' },
  { path: '/en/unknown-audit/', lang: 'en', heading: 'Page not found.', skip: 'Skip to content', home: 'Go home', homePath: '/en.html' },
  { path: '/en/unknown-audit/deeper/', lang: 'en', heading: 'Page not found.', skip: 'Skip to content', home: 'Go home', homePath: '/en.html' },
]

for (const example of errors) {
  test(`AUD-NAV-002 · erro localizado, reload e skip link na mesma URL · ${example.path}`, async ({ page, browserName }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const path = `${example.path}?ref=audit#missing`
    expect((await page.goto(path)).status()).toBe(404)
    expect((await page.reload()).status()).toBe(404)
    await expect(page).toHaveURL(path)
    await expect(page.locator('html')).toHaveAttribute('lang', example.lang)
    await expect(page.getByRole('heading', { level: 1, name: example.heading })).toBeVisible()

    const skip = page.getByRole('link', { name: example.skip })
    await expect(skip).toHaveAttribute('href', new URL(`${example.path}?ref=audit#main`, page.url()).href)
    const timeOrigin = await page.evaluate(() => globalThis.performance.timeOrigin)
    // Playwright WebKit on Windows skips ordinary links in sequential keyboard navigation.
    if (browserName === 'webkit' && process.platform === 'win32') await skip.focus()
    else await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`${example.path}?ref=audit#main`)
    await expect(page.locator('main')).toBeFocused()
    expect(await page.evaluate(() => globalThis.performance.timeOrigin)).toBe(timeOrigin)

    await page.getByRole('link', { name: example.home, exact: true }).click()
    await expect(page).toHaveURL(example.homePath)
  })
}

test('AUD-NAV-002 · idioma e tema na recuperação com caminhos pelo header e footer', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('/endereco-ausente/?ref=audit#main')
  await page.getByRole('radio', { name: 'Tema escuro' }).check()
  await page.locator('.site-header .language').click()
  await expect(page).toHaveURL('/en/endereco-ausente/?ref=audit#main')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found.' })).toBeVisible()
  expect((await page.reload()).status()).toBe(404)
  await page.locator('#main-nav').getByRole('link', { name: 'Contact', exact: true }).click()
  await expect(page).toHaveURL('/en/contact/')
  await page.goBack()
  await page.locator('.site-footer nav').getByRole('link', { name: 'Services', exact: true }).click()
  await expect(page).toHaveURL('/en/services/')
})
