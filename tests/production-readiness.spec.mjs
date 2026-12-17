import { expect, test } from '@playwright/test'

test('aliases e erros localizados têm status HTTP próprio e mantêm a query', async ({ request, page }) => {
  for (const [alias, target] of [['/index.html', '/'], ['/en/', '/en.html'], ['/services.html', '/en/services/'],
    ['/projetos/hs-imas/index.html', '/projetos/hs-imas/'], ['/projects/padaria', '/projects/padaria/']]) {
    const response = await request.get(alias + '?source=fixture', { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toBe(target + '?source=fixture')
  }
  for (const [path, language] of [['/404.html', 'pt-BR'], ['/en/404.html', 'en'], ['/en/missing-audit/deep/', 'en']]) {
    expect((await page.goto(path)).status()).toBe(404)
    await expect(page.locator('html')).toHaveAttribute('lang', language)
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
  }
  expect((await request.get('/assets/missing-audit.js')).status()).toBe(404)
})

test('falha de chunk deixa o contato prerenderizado e permite recarga por escolha do visitante', async ({ page }) => {
  await page.route(/\/assets\/contact-page-[^/]+\.js$/, route => route.abort())
  await page.goto('/en/contact/')
  const banner = page.locator('#portfolio-asset-error')
  await expect(banner.getByRole('status')).toHaveText(/could not load/)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('a[href^="mailto:"]').first()).toBeAttached()
  await page.unroute(/\/assets\/contact-page-[^/]+\.js$/)
  await banner.getByRole('button', { name: 'Reload page' }).click()
  await expect(banner).toBeHidden()
  await expect(page.getByRole('radio', { name: 'I have a professional opportunity' })).toBeVisible()
})

test('timeout interrompe a requisição localmente e mantém o rascunho para uma nova tentativa', async ({ page }) => {
  let requests = 0
  await page.route('https://api.emailjs.com/**', async route => {
    requests++
    if (requests === 1) return
    await route.fulfill({ status: 200, body: 'OK' })
  })
  await page.goto('/en/contact/?reason=other#contact-form')
  const form = page.locator('#contact-form')
  await form.locator('[name=name]').fill('Fixture')
  await form.locator('[name=email]').fill('fixture@example.test')
  await form.locator('[name=subject]').fill('Fixture subject')
  await form.locator('[name=message]').fill('Synthetic test message')
  await form.getByRole('button', { name: 'Send message' }).click()
  await expect(form.getByRole('status')).toContainText('took too long', { timeout: 15_000 })
  await expect(form.locator('[name=message]')).toHaveValue('Synthetic test message')
  expect(requests).toBe(1)
  await form.getByRole('button', { name: 'Send message' }).click()
  await expect(form.locator('[name=message]')).toHaveValue('')
  expect(requests).toBe(2)
})
