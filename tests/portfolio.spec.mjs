import { expect, test } from '@playwright/test'

test('Home apresenta três destaques e permite explorar o catálogo', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alex Gianasi')
  await expect(page.locator('.project-card h3')).toHaveText(['HS Imãs', 'OdontoFlow', 'Bella Massa'])
  await expect(page.locator('.hero-visual img')).toHaveJSProperty('complete', true)
  const filters = page.locator('.project-filters')
  await expect(filters.getByRole('button', { name: 'Todos', pressed: true })).toBeVisible()
  expect(await filters.evaluate((el) => el.ownerDocument.defaultView.getComputedStyle(el, '::before').content)).toBe('none')
  await filters.getByRole('button', { name: 'IA & Automação' }).click()
  await expect(filters.getByRole('button', { name: 'IA & Automação', pressed: true })).toBeVisible()
  await expect(page.locator('.project-card')).toHaveCount(1)
  await page.getByRole('link', { name: 'Ver todos os projetos' }).click()
  await expect(page).toHaveURL(/projetos\/$/)
  await expect(page.locator('.project-card')).toHaveCount(3)
  await page.getByRole('searchbox').fill('bella massa')
  await expect(page.locator('.project-card')).toHaveCount(1)
  await page.getByRole('link', { name: 'Detalhes de Bella Massa' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bella Massa')
  await expect(page.getByText('Next.js', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: /Visão técnica/ }).click()
  await expect(page.getByRole('heading', { name: 'Exportação estática' })).toBeVisible()
  await page.context().route('**/projects/padaria/', async (route) => {
    const response = await route.fetch()
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': "script-src 'none'" } })
  })
  const [demo] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'Abrir site (abre em nova aba)', exact: true }).click(),
  ])
  await expect(demo).toHaveURL(/projects\/padaria\/$/)
  await expect(demo).toHaveTitle(/Bella Massa \| Padaria Artesanal Premium/)
  await expect(demo.getByText('Demonstração de portfólio', { exact: true })).toBeVisible()
})

test('perspectivas alternam sem recarregar e mantêm URLs próprias e conteúdo estático', async ({ browser, page }) => {
  await page.goto('/projetos/odontoflow/')
  await page.locator('html[data-motion-observed]').waitFor()
  const breadcrumb = page.getByRole('navigation', { name: 'Caminho do projeto' })
  await expect(breadcrumb.getByRole('link', { name: 'Início' })).toBeVisible()
  await expect(page.locator('.project-detail-meta')).not.toContainText('?')
  const perspectives = page.getByRole('navigation', { name: 'Perspectivas do projeto' })
  const heading = page.getByRole('heading', { name: 'OdontoFlow', exact: true })
  await heading.evaluate((element) => { element.dataset.originalHeading = 'true' })
  await expect(perspectives.getByRole('link', { name: /Visão comercial/ })).toHaveAttribute('aria-current', 'page')
  await perspectives.getByRole('link', { name: /Visão técnica/ }).press('Enter')
  await expect(page).toHaveURL(/projetos\/odontoflow\/tecnica\/#project-perspective$/)
  await expect(heading).toHaveAttribute('data-original-heading', 'true')
  await expect(page.getByRole('heading', { name: 'Stack tecnológica' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Configuração da clínica' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'O problema' })).toBeVisible()
  await expect(heading).toHaveAttribute('data-original-heading', 'true')
  await page.goForward()
  await expect(page.getByRole('heading', { name: 'Stack tecnológica' })).toBeVisible()
  await expect(heading).toHaveAttribute('data-original-heading', 'true')
  const english = page.locator('header a[hreflang="en"]')
  await english.click()
  await expect(page).toHaveURL(/en\/projects\/odontoflow\/technical\/$/)
  await expect(page.getByRole('heading', { name: 'Technology stack' })).toBeVisible()
  const staticPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, colorScheme: 'dark' })
  try {
    await staticPage.goto(page.url())
    await expect(staticPage.getByRole('heading', { name: 'Technology stack' })).toBeVisible()
    await staticPage.getByRole('link', { name: /Business overview/ }).click()
    await expect(staticPage.getByRole('heading', { name: 'The problem' })).toBeVisible()
  } finally {
    await staticPage.close()
  }
})

test('a demonstração da Bella Massa mostra o carregamento e navega pelas avaliações ilustrativas', async ({ page }) => {
  await page.route('**/_next/**/*.js', (route) => route.abort())
  await page.goto('/projects/padaria/', { waitUntil: 'domcontentloaded' })
  const loader = page.getByRole('status').filter({ hasText: 'Preparando delícias' })
  await expect(loader).toBeVisible()
  await page.locator('html').evaluate((element) => {
    const window = element.ownerDocument.defaultView
    window.dispatchEvent(new window.Event('bella-massa-ready'))
  })
  await expect(loader).toHaveCount(0, { timeout: 4000 })
  const reviews = page.getByRole('region', { name: 'Avaliações ilustrativas' })
  await expect(reviews.getByText('Exemplo 1 de 4')).toBeVisible()
  await reviews.getByRole('button', { name: 'Próxima avaliação' }).press('Enter')
  await expect(reviews.getByText('Exemplo 2 de 4')).toBeVisible()
  await reviews.getByRole('button', { name: 'Mostrar avaliação 4' }).click()
  await reviews.getByRole('button', { name: 'Próxima avaliação' }).click()
  await expect(reviews.getByText('Exemplo 1 de 4')).toBeVisible()
})

test('galeria abre imagem em diálogo e devolve o foco ao fechar', async ({ page }) => {
  await page.goto('/projetos/odontoflow/')
  const thumbnail = page.getByRole('link', { name: /Ampliar/ })
  await thumbnail.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Galeria' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Galeria' })).not.toBeVisible()
  await expect(thumbnail).toBeFocused()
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

test('LogoLoop pausa no hover, responde ao arrasto e mantém a pausa pelo teclado', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const loop = page.locator('.logo-loop-viewport')
  const track = page.locator('.logo-loop-track')
  const playback = () => track.evaluate((element) => element.getAnimations()[0]?.playState)
  const time = () => track.evaluate((element) => Number(element.getAnimations()[0]?.currentTime))
  await expect(loop).toHaveAttribute('data-loop-enabled', '')
  await expect.poll(playback).toBe('running')
  await expect(page.getByRole('region', { name: 'Tecnologias' }).getByRole('button')).toHaveCount(0)
  const bounds = await loop.boundingBox()
  await page.mouse.move(bounds.x + 350, bounds.y + 18)
  await expect.poll(playback).toBe('paused')
  const start = await time()
  await page.mouse.down()
  await page.mouse.move(bounds.x + 180, bounds.y + 18, { steps: 5 })
  await page.mouse.up()
  expect(await time()).toBeGreaterThan(start)
  await expect.poll(playback).toBe('paused')
  await page.mouse.move(10, 10)
  await expect.poll(playback).toBe('running')
  await loop.press('Space')
  await loop.evaluate((element) => element.blur())
  await expect.poll(playback).toBe('paused')
  await loop.press('Space')
  await loop.evaluate((element) => element.blur())
  await expect.poll(playback).toBe('running')
})

test.describe('LogoLoop por toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  test('um toque na faixa alterna a pausa', async ({ page }) => {
    await page.goto('/')
    const loop = page.locator('.logo-loop-viewport')
    await loop.scrollIntoViewIfNeeded()
    const playback = () => page.locator('.logo-loop-track').evaluate((element) => element.getAnimations()[0]?.playState)
    await expect.poll(playback).toBe('running')
    await loop.tap()
    await expect.poll(playback).toBe('paused')
    await loop.tap()
    await expect.poll(playback).toBe('running')
  })
})

test('revelação acompanha as duas direções e cede ao foco e ao movimento reduzido', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const hero = page.locator('.hero-visual')
  const card = page.locator('#portfolio .project-card').first()
  const heading = page.locator('#portfolio .section-heading').getByRole('heading')
  const opacity = () => card.evaluate((el) => Number(el.ownerDocument.defaultView.getComputedStyle(el).opacity))
  const bounds = (el) => {
    let top = el.offsetTop
    for (let parent = el.offsetParent; parent; parent = parent.offsetParent) top += parent.offsetTop + parent.clientTop
    return { top, height: el.offsetHeight }
  }
  const position = await card.evaluate(bounds)
  const headingPosition = await heading.evaluate(bounds)
  const scroll = (delta) => page.locator('html').evaluate((root, y) => root.ownerDocument.defaultView.scrollTo({ top: y, behavior: 'instant' }), delta)
  const lowerEdge = position.top - 855
  await expect(hero).toHaveCSS('opacity', '1')
  await scroll(headingPosition.top - 855)
  await expect(heading).not.toHaveCSS('filter', 'none')
  await scroll(lowerEdge)
  await expect(card).toHaveAttribute('data-reveal-edge', 'bottom')
  await expect.poll(opacity).toBeLessThan(.9)
  const lowerOpacity = await opacity()
  const translate = () => card.evaluate((el) => Number.parseFloat(el.ownerDocument.defaultView.getComputedStyle(el).translate.split(' ')[1]))
  await expect.poll(translate).toBeGreaterThan(40)
  const rebound = await page.locator('.site-header').evaluate((el) => {
    const height = el.ownerDocument.defaultView.innerHeight
    const zone = Math.min(280, Math.max(125, (height - el.offsetHeight) * .29))
    return height - zone * .85
  })
  await scroll(position.top - rebound)
  await expect.poll(translate).toBeLessThan(-8)
  await expect(card).toHaveCSS('opacity', '1')
  await scroll(position.top - 420)
  await expect(heading).toHaveCSS('filter', 'none')
  await expect(card).toHaveCSS('opacity', '1')
  await scroll(position.top + position.height - 110)
  await expect(card).toHaveAttribute('data-reveal-edge', 'top')
  await expect.poll(opacity).toBeLessThan(.9)
  await scroll(lowerEdge)
  await expect(card).toHaveAttribute('data-reveal-edge', 'bottom')
  await expect.poll(async () => Math.abs(await opacity() - lowerOpacity)).toBeLessThan(.03)

  const link = card.getByRole('link', { name: 'Detalhes de HS Imãs' })
  await link.evaluate((el) => el.focus({ preventScroll: true }))
  await expect(card).toHaveCSS('opacity', '1')
  await link.evaluate((el) => el.blur())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await scroll(headingPosition.top - 855)
  await expect(heading).toHaveCSS('filter', 'none')
  await expect(card).toHaveCSS('opacity', '1')
  await scroll(100000)
  await expect(page.locator('.site-footer')).toHaveCSS('opacity', '1')
  await scroll(0)
  await expect(hero).toHaveCSS('opacity', '1')
  await expect(page.locator('#hero-title')).toHaveCSS('filter', 'none')
})

test('a roda percorre posições intermediárias e pode inverter a rolagem', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.locator('html[data-motion-observed]').waitFor()
  await page.mouse.move(100, 300)
  const root = page.locator('html')
  const position = () => root.evaluate((el) => el.ownerDocument.defaultView.scrollY)
  await root.evaluate((el) => {
    const view = el.ownerDocument.defaultView
    view.wheelPositions = []
    view.addEventListener('scroll', () => view.wheelPositions.push(view.scrollY), { passive: true })
  })
  await page.mouse.wheel(0, 420)
  await expect.poll(position).toBe(420)
  const positions = await root.evaluate((el) => el.ownerDocument.defaultView.wheelPositions)
  expect(positions.filter((y) => y > 0 && y < 420).length).toBeGreaterThan(3)
  await page.mouse.wheel(0, -260)
  await expect.poll(position).toBe(160)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const handled = await root.evaluate((el) => {
    const view = el.ownerDocument.defaultView
    return !view.dispatchEvent(new view.WheelEvent('wheel', { cancelable: true, deltaY: 420 }))
  })
  expect(handled).toBe(false)
})
