import { expect, test } from '@playwright/test'

test('Home apresenta três destaques e permite explorar o catálogo', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alex Gianasi')
  await expect(page.locator('.project-card h3')).toHaveText(['HS Imãs', 'OdontoFlow', 'Bella Massa'])
  await expect(page.locator('.hero-visual img')).toHaveJSProperty('complete', true)
  await page.getByRole('button', { name: 'Pausar faixa de tecnologias' }).click()
  await expect(page.locator('.logo-loop')).toHaveAttribute('data-paused', 'true')
  await page.getByRole('button', { name: 'IA & Automação' }).click()
  await expect(page.locator('.project-card')).toHaveCount(1)
  await page.getByRole('link', { name: 'Ver todos os projetos' }).click()
  await expect(page).toHaveURL(/projetos\/$/)
  await expect(page.locator('.project-card')).toHaveCount(3)
  await page.getByRole('searchbox').fill('bella massa')
  await expect(page.locator('.project-card')).toHaveCount(1)
  await page.getByRole('link', { name: 'Detalhes de Bella Massa' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bella Massa')
  const [demo] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'Visualizar projeto (abre em nova aba)', exact: true }).click(),
  ])
  await expect(demo).toHaveURL(/projects\/padaria\/$/)
})

test('preferências de tema e idioma atravessam as rotas', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Tema claro' }).click()
  await expect(page.getByRole('button', { name: 'Tema claro' })).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/servicos/')
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark')
  await page.getByRole('link', { name: /Ver em inglês/ }).click()
  await expect(page).toHaveURL(/en\/services\/$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Digital solutions')
})

test('menu mobile e formulário respondem ao teclado e aos estados de erro', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Abrir menu' })
  await menu.press('Enter')
  await expect(page.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await page.route('https://api.emailjs.com/**', (route) => route.fulfill({ status: 500, body: 'Test error' }))
  await page.goto('/contato/')
  await page.getByRole('button', { name: 'Enviar mensagem' }).click()
  await expect(page.getByLabel('Nome', { exact: true })).toBeFocused()
  await page.getByLabel('Nome', { exact: true }).fill('Teste')
  await page.getByLabel('Seu e-mail').fill('example@example.test')
  await page.getByLabel('Mensagem', { exact: true }).fill('Verificação automática do formulário.')
  await page.getByRole('button', { name: 'Enviar mensagem' }).click()
  await expect(page.getByRole('status')).toContainText('O envio falhou')
})

test('404 tem retorno e o FAQ é acessível na rota de serviços', async ({ page }) => {
  const response = await page.goto('/endereco-que-nao-existe/')
  expect(response.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada.')
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/servicos/#faq')
  await page.getByText('Quanto custa desenvolver um site?', { exact: true }).click()
  await expect(page.getByText(/Escopo, conteúdo e integrações/)).toBeVisible()
})

test('primeira tela desktop termina no carrossel e a navegação marca uma seção por vez', async ({ page }) => {
  await page.setViewportSize({ width: 1878, height: 921 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const position = await page.locator('.first-screen').evaluate((screen) => ({
    marquee: screen.querySelector('.logo-loop').getBoundingClientRect().bottom,
    projects: screen.ownerDocument.getElementById('portfolio').getBoundingClientRect().top,
    viewport: screen.ownerDocument.defaultView.innerHeight,
  }))
  expect(position.projects).toBeGreaterThan(position.viewport)
  expect(Math.abs(position.marquee - position.viewport)).toBeLessThanOrEqual(2)
  const current = page.locator('#main-nav [aria-current]')
  await expect(current).toHaveText('Início')
  await page.getByRole('link', { name: 'Explore meu trabalho' }).press('Enter')
  await expect(page).toHaveURL(/#portfolio$/)
  await expect(current).toHaveText('Projetos')
  await page.locator('#main-nav').getByRole('link', { name: 'Habilidades' }).click()
  await expect(current).toHaveText('Habilidades')
})

test('projeto, serviço e plano encaminham para contato com assunto preenchido', async ({ page }) => {
  await page.goto('/projetos/odontoflow/')
  await page.getByRole('link', { name: 'Solicitar orçamento', exact: true }).click()
  const reason = page.getByLabel('Motivo do contato')
  const subject = page.getByLabel('Assunto')
  await expect(reason).toHaveValue('quote')
  await expect(subject).toHaveValue('OdontoFlow')
  await page.goto('/servicos/')
  await page.getByRole('link', { name: 'Conversar sobre este plano' }).first().click()
  await expect(subject).toHaveValue('Essencial')
  await page.goto('/servicos/sites-institucionais/')
  await page.getByRole('link', { name: 'Conversar sobre este serviço' }).click()
  await expect(subject).toHaveValue('Sites Institucionais')
})

test('efeitos de ponteiro e animações fora da tela respeitam movimento reduzido', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-motion-observed', '')
  const hero = page.locator('.hero')
  await hero.hover({ position: { x: 550, y: 100 } })
  await expect(hero).toHaveAttribute('data-pointing', '')
  await expect.poll(() => hero.evaluate((element) => element.style.getPropertyValue('--pointer-y'))).not.toMatch(/^(|0\.000)$/)

  for (const action of await hero.locator('.hero-actions a').all()) {
    await action.hover()
    await expect(action).not.toHaveAttribute('data-motion-pointer')
    await expect(action.locator('.magnetic-content')).toHaveCount(0)
    await expect(hero).toHaveAttribute('data-pointing', '')
  }

  const card = page.locator('.project-card').first()
  await card.scrollIntoViewIfNeeded()
  await card.hover({ position: { x: 50, y: 90 } })
  await expect(card).toHaveAttribute('data-pointing', '')
  await page.locator('#skills').scrollIntoViewIfNeeded()
  await expect(page.locator('.logo-loop-viewport')).not.toHaveAttribute('data-in-view', '')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(card).not.toHaveAttribute('data-pointing', '')
  await expect(page.locator('.logo-loop-viewport')).not.toHaveAttribute('data-loop-enabled', '')
  await expect.poll(() => page.locator('.logo-loop-track').evaluate((track) => track.getAnimations().length)).toBe(0)
  await expect(page.getByRole('link', { name: 'Detalhes de HS Imãs' })).toBeVisible()
})

test('filtro de serviços mantém categorias acessíveis e permite voltar ao catálogo completo', async ({ page }) => {
  await page.goto('/servicos/')
  const filters = page.getByRole('group', { name: 'Categorias de serviços' })
  const dental = filters.getByRole('button', { name: 'Soluções odontológicas' })
  await dental.press('Enter')
  await expect(dental).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#services .service-card')).toHaveCount(1)
  await filters.getByRole('button', { name: 'Todos' }).press('Enter')
  await expect(page.locator('#services .service-card')).toHaveCount(11)
})

test('loader aparece durante uma inicialização lenta e sai quando a página hidrata', async ({ page }) => {
  let release
  const gate = new Promise((resolve) => { release = resolve })
  await page.route(/\/assets\/main-[^/]+\.js$/, async (route) => {
    await gate
    await route.continue()
  })
  try {
    await page.goto('/', { waitUntil: 'commit' })
    const loader = page.locator('.portfolio-loading-screen')
    await expect(loader).toBeVisible()
    await expect(loader.locator('.portfolio-three-body__dot')).toHaveCount(3)
    await expect(loader.locator('.portfolio-three-body')).toHaveCSS('animation-name', 'portfolio-loader-spin')
    release()
    await expect(loader).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  } finally {
    release()
  }
})

test('loader volta em cada reload com a duração de 800 ms', async ({ page }) => {
  await page.goto('/')
  const loader = page.locator('.portfolio-loading-screen')
  await expect(loader).toBeHidden()

  for (let reload = 0; reload < 2; reload += 1) {
    await page.reload({ waitUntil: 'commit' })
    await expect(page.locator('html')).toHaveAttribute('data-portfolio-loading', 'reload')
    await expect(loader).toBeVisible()
    await expect(loader).toHaveCSS('animation-duration', '0.8s')
    await expect(loader).toBeHidden()
  }
})

test('LogoLoop desliza, responde ao arrasto e mantém a pausa', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const loop = page.locator('.logo-loop-viewport')
  const track = page.locator('.logo-loop-track')
  const playback = () => track.evaluate((element) => element.getAnimations()[0]?.playState)
  const time = () => track.evaluate((element) => Number(element.getAnimations()[0]?.currentTime))
  await expect(loop).toHaveAttribute('data-loop-enabled', '')
  await expect.poll(playback).toBe('running')
  await page.getByRole('button', { name: 'Pausar faixa de tecnologias' }).click()
  await expect.poll(playback).toBe('paused')
  const start = await time()
  const bounds = await loop.boundingBox()
  await page.mouse.move(bounds.x + 350, bounds.y + 18)
  await page.mouse.down()
  await page.mouse.move(bounds.x + 180, bounds.y + 18, { steps: 5 })
  await page.mouse.up()
  expect(await time()).toBeGreaterThan(start)
  await expect.poll(playback).toBe('paused')
  await page.getByRole('button', { name: 'Retomar faixa de tecnologias' }).click()
  await expect.poll(playback).toBe('running')
})
