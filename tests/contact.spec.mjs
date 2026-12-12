import { expect, test } from '@playwright/test'

test('Contato converge para a mesma rota a partir do menu, do rodapé e do CTA da Home', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  const nav = page.locator('#main-nav').getByRole('link', { name: 'Contato', exact: true })
  for (const source of ['/', '/sobre/trajetoria/', '/projetos/', '/habilidades/', '/servicos/']) {
    await page.goto(source)
    await nav.click()
    await expect(page).toHaveURL('/contato/')
    await expect(nav).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Grandes ideias começam com uma conversa.')
    await expect.poll(() => page.evaluate(() => globalThis.scrollY)).toBe(0)
  }
  await page.goto('/')
  await page.locator('.home-contact').getByRole('link', { name: 'Entrar em contato' }).click()
  await expect(page).toHaveURL('/contato/')
  await page.goBack()
  await expect(page).toHaveURL('/')
  await page.goForward()
  await expect(page).toHaveURL('/contato/')
  await page.reload()
  await expect(nav).toHaveAttribute('aria-current', 'page')
  await page.getByRole('link', { name: 'Vamos conversar' }).click()
  await expect(page.locator('#contact-options')).toBeFocused()
  await expect(page.locator('#contact-options-title')).toBeInViewport()
  await page.locator('footer').getByRole('link', { name: 'Contato', exact: true }).click()
  await expect(page).toHaveURL('/contato/')
  await expect.poll(() => page.evaluate(() => globalThis.scrollY)).toBe(0)
})

test('menu mobile em inglês abre Contato e preserva o tema escolhido após reload', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('/en.html')
  await page.getByRole('radio', { name: /dark/i }).click()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.locator('#main-nav').getByRole('link', { name: 'Contact', exact: true }).click()
  await expect(page).toHaveURL('/en/contact/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Great ideas begin with a conversation.')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect.poll(() => page.locator('.contact-hero-art img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
  await expect.poll(() => page.evaluate(() => globalThis.document.documentElement.scrollWidth - globalThis.innerWidth)).toBe(0)
})

test('alternar intenção preserva rascunhos e envia os campos profissionais ao EmailJS', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let request
  let releaseResponse
  const response = new Promise(resolve => { releaseResponse = resolve })
  let received = 0
  await page.route('https://api.emailjs.com/**', async route => {
    received++
    request = route.request().postDataJSON()
    await response
    await route.fulfill({ status: 200, body: 'OK' })
  })
  await page.goto('/contato/')
  const project = page.getByRole('radio', { name: 'Tenho um projeto em mente' })
  const work = page.getByRole('radio', { name: 'Tenho uma oportunidade profissional' })
  const form = page.locator('#contact-form')
  try {
    await form.getByLabel('Nome', { exact: true }).fill('Teste')
    await form.getByLabel('Seu e-mail').fill('example@example.test')
    await form.getByLabel('Empresa').fill('Empresa de teste')
    await form.getByLabel('Serviço de interesse').selectOption('Landing Pages')
    await form.getByLabel('Descrição do projeto').fill('Um rascunho de projeto.')
    await project.focus()
    await project.press('ArrowRight')
    await expect(work).toBeChecked()
    await expect(form.getByLabel('Empresa')).toHaveValue('Empresa de teste')
    await form.getByLabel('Tipo de oportunidade').selectOption('Vaga de trabalho')
    await form.getByLabel('Assunto').fill('Proposta de trabalho')
    await form.getByLabel('Mensagem').fill('Gostaria de conversar.')
    await project.check()
    await expect(form.getByLabel('Serviço de interesse')).toHaveValue('Landing Pages')
    await expect(form.getByLabel('Descrição do projeto')).toHaveValue('Um rascunho de projeto.')
    await work.check()
    await expect(form.getByLabel('Assunto')).toHaveValue('Proposta de trabalho')
    const send = form.getByRole('button', { name: 'Entrar em contato' })
    await send.click()
    await expect(send).toBeDisabled()
    await expect.poll(() => received).toBe(1)
    expect(request.template_params).toMatchObject({
      name: 'Teste',
      email: 'example@example.test',
      subject: 'Proposta de trabalho',
      message: expect.stringContaining('Tipo de oportunidade: Vaga de trabalho'),
    })
    expect(request.template_params.message).toContain('Empresa: Empresa de teste')
    releaseResponse()
    await expect(form.getByRole('status')).toContainText(/enviad/i)
    await expect(form.getByLabel('Nome', { exact: true })).toHaveValue('')
    expect(received).toBe(1)
  } finally {
    releaseResponse()
  }
})

test('canais diretos usam os destinos cadastrados e copiam o endereço de e-mail', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/contato/')
  const channels = page.locator('.contact-channels')
  await expect(channels.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /wa\.me\/\d+5910$/)
  await expect(channels.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', /linkedin\.com\/in\//)
  await expect(channels.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', /github\.com\//)
  const mailto = await channels.getByRole('link', { name: /E-mail/ }).getAttribute('href')
  await channels.getByRole('button', { name: 'Copiar endereço de e-mail' }).click()
  await expect(page.locator('.contact-direct-panel').getByRole('status')).toHaveText('Endereço de e-mail copiado.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(mailto.replace('mailto:', ''))
})
