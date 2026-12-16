import { expect, test } from '@playwright/test'

test('a Hero de Serviços usa a ilustração responsiva e leva ao catálogo em um clique', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/servicos/')
  const hero = page.locator('.store-hero')
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Seu negócio merece mais do que apenas um site.')
  const image = hero.getByRole('img', { name: /Codex/ })
  await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
  await expect.poll(() => image.evaluate(img => img.currentSrc)).toMatch(/images\/services\/ai-640\.webp$/)
  await expect(page.locator('.portfolio-loading-screen')).toHaveCount(0)
  await hero.getByRole('link', { name: 'Encontrar minha solução' }).click()
  await expect(page).toHaveURL(/\/servicos\/#services$/)
  await expect(page.getByRole('heading', { name: 'Encontre a solução ideal para seu negócio.' })).toBeInViewport()
})

for (const [width, route] of [[320, '/servicos/'], [820, '/en/services/'], [1440, '/servicos/']]) {
  test(`as duas faces dos 11 serviços cabem nos cards a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: width === 820 ? 'light' : 'dark' })
    await page.goto(route)
    await page.locator('.store-expand-button').click()
    const cards = page.locator('.store-card')
    await expect(cards).toHaveCount(11)
    const geometry = await cards.evaluateAll(async elements => {
      await elements[0].ownerDocument.fonts.ready
      return elements.map(card => ({
        height: card.offsetHeight,
        faces: [...card.querySelectorAll('.store-card-face')].map(face => {
          const actions = face.querySelector('.store-card-actions')
          const bounds = face.getBoundingClientRect()
          const view = face.ownerDocument.defaultView
          return {
            height: face.offsetHeight,
            overflow: [face.scrollWidth - face.clientWidth, face.scrollHeight - face.clientHeight],
            overflowY: view.getComputedStyle(face).overflowY,
            price: Math.round(bounds.bottom - face.querySelector('.store-price strong').getBoundingClientRect().bottom),
            buttons: [...actions.children].map(button => {
              const rect = button.getBoundingClientRect()
              return { width: rect.width, height: rect.height, fits: rect.bottom <= bounds.bottom + 1 && rect.top >= bounds.top - 1 }
            }),
          }
        }),
      }))
    })
    expect(new Set(geometry.map(card => card.height)).size).toBe(1)
    expect(new Set(geometry.flatMap(card => card.faces.map(face => face.price))).size).toBe(1)
    for (const card of geometry) for (const face of card.faces) {
      expect(face.height).toBe(card.height)
      expect(face.overflowY).toBe('visible')
      expect(Math.max(...face.overflow)).toBeLessThanOrEqual(1)
      expect(Math.abs(face.buttons[0].width - face.buttons[1].width)).toBeLessThanOrEqual(1)
      expect(face.buttons.every(button => button.fits && button.height >= 44)).toBe(true)
    }
    for (const card of await cards.all()) {
      await card.getByRole('button', { name: /^(Virar card|Flip card)/ }).press('Enter')
      await expect(card).toHaveAttribute('data-flipped', 'true')
      await expect(card.locator('.showcase-back .store-price')).toBeVisible()
    }
  })
}

test('a janela compacta se transforma a partir do verso e devolve o foco ao fechar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/servicos/')
  const card = page.getByRole('article', { name: 'Landing Pages', exact: true })
  await card.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await card.locator('.showcase-front .store-card-heading').hover()
  await expect(card).toHaveAttribute('data-flipped', 'true')
  const opener = card.locator('.showcase-back [aria-haspopup="dialog"]')
  await card.locator('.showcase-rotator').evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)))
  const source = await card.boundingBox()
  await opener.click()
  const dialog = page.locator('.service-expanded')
  const samples = await dialog.evaluate(element => {
    const shell = element.querySelector('.project-window')
    const details = element.querySelector('.project-window-inner')
    const view = element.ownerDocument.defaultView
    const tracks = element.getAnimations({ subtree: true }).filter(track => track.effect.getTiming().duration === 1200)
    const at = ms => {
      tracks.forEach(track => { track.pause(); track.currentTime = ms })
      const { width, height, x } = shell.getBoundingClientRect()
      return { width, height, x, opacity: Number(view.getComputedStyle(details).opacity) }
    }
    const result = [at(0), at(640), at(970)]
    tracks.forEach(track => track.finish())
    return result
  })
  expect(samples[0].x).toBeCloseTo(source.x, 0)
  expect(samples[0].width).toBeCloseTo(source.width, 0)
  expect(samples[1]).toMatchObject({ width: 864, opacity: 0 })
  expect(samples[1].height).toBeLessThanOrEqual(675)
  expect(samples[2].opacity).toBeGreaterThan(0)
  await expect(dialog.getByRole('tab', { name: 'Visão geral' })).toHaveAttribute('aria-selected', 'true')
  const included = dialog.getByRole('tab', { name: 'O que está incluso' })
  await dialog.getByRole('tab', { name: 'Visão geral' }).press('ArrowRight')
  await expect(included).toBeFocused()
  await expect(included).toHaveAttribute('aria-selected', 'true')
  await expect(dialog.getByRole('heading', { name: 'Entregáveis cadastrados' })).toBeVisible()
  await expect(dialog.locator('[data-project-morphing]')).toHaveCount(0)
  const whatsapp = dialog.getByRole('link', { name: 'Conversar pelo WhatsApp' })
  await expect(whatsapp).toHaveAttribute('href', /wa\.me\/\d+\?text=.*Landing%20Pages/)
  await expect(dialog.locator('.project-window-backdrop')).toHaveCSS('backdrop-filter', 'blur(14px)')
  await page.mouse.click(12, 120)
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
  await expect(card).toHaveAttribute('data-flipped', 'true')
})

const guideCases = [
  { locale: 'pt', route: '/servicos/', start: 0, end: 6 },
  { locale: 'pt', route: '/servicos/', start: 6, end: 11 },
  { locale: 'en', route: '/en/services/', start: 0, end: 6 },
  { locale: 'en', route: '/en/services/', start: 6, end: 11 },
]

for (const { locale, route, start, end } of guideCases) {
  test(`o guia comercial de cada serviço está completo em ${locale} · ${start + 1}–${end}`, async ({ page }) => {
    await page.setViewportSize({ width: locale === 'pt' ? 1440 : 390, height: 820 })
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'pt' ? 'dark' : 'light' })
    await page.goto(route)
    await page.locator('.store-expand-button').click()
    const cards = page.locator('.store-card')
    await expect(cards).toHaveCount(11)
    for (const card of (await cards.all()).slice(start, end)) {
      const title = await card.getAttribute('aria-label')
      await card.locator('.showcase-front [aria-haspopup="dialog"]').press('Enter')
      const dialog = page.getByRole('dialog', { name: title, exact: true })
      const tabs = dialog.getByRole('tab')
      const panel = dialog.getByRole('tabpanel')
      await expect(tabs).toHaveCount(4)
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
      await expect(panel.locator('.store-guide-example')).toBeVisible()
      await expect(panel.locator('.store-guide-audience li').first()).toBeVisible()
      await expect(panel.locator('.store-guide-compare a')).toHaveAttribute('href', /\/$/)
      await tabs.nth(1).click()
      await expect(panel.getByRole('listitem').first()).toBeVisible()
      await expect(panel.getByRole('heading')).toHaveCount(2)
      await tabs.nth(2).click()
      await expect(panel.getByRole('heading')).toHaveCount(2)
      await tabs.nth(3).click()
      const questions = panel.locator('summary')
      expect(await questions.count()).toBeGreaterThanOrEqual(2)
      await questions.first().click()
      await expect(panel.locator('details[open] p')).toBeVisible()
      await expect(panel.locator('.store-guide-content')).toHaveCSS('filter', 'none')
      const quote = dialog.locator('.store-dialog-contact a').first()
      expect(await quote.evaluate(link => new URL(link.href).searchParams.get('subject'))).toBe(title)
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
    }
  })
}
