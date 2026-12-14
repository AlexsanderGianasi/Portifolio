import { expect, test } from '@playwright/test'

const routeOnly = /\/(?:journey|skills-page|contact-page|services-store|light-rays)-[^/]+\.js$/

test('Home entrega só o código comum e o catálogo móvel dispensa a arte de desktop', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const paths = new Set()
  page.on('request', request => paths.add(new URL(request.url()).pathname))

  await page.goto('/')
  await expect(page.locator('.portfolio-loading-screen')).toBeHidden()
  expect([...paths].filter(path => routeOnly.test(path))).toEqual([])
  expect([...paths].some(path => path.startsWith('/projects/padaria/'))).toBe(false)

  paths.clear()
  await page.goto('/projetos/')
  await expect(page.locator('.portfolio-loading-screen')).toBeHidden()
  await expect(page.locator('.showcase-hero-art')).toBeHidden()
  expect([...paths].filter(path => path.includes('/images/profile/about-transparent-'))).toEqual([])
  expect(await page.locator('iframe').count()).toBe(0)
  expect([...paths].some(path => path.startsWith('/projects/padaria/') || path.startsWith('/projects/odontoflow/'))).toBe(false)
})

test('Trajetória mantém capítulos e usa fundo estático antes de carregar qualquer WebGL', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const lighting = []
  page.on('request', request => {
    if (/\/light-rays-[^/]+\.js$/.test(new URL(request.url()).pathname)) lighting.push(request.url())
  })
  await page.goto('/sobre/trajetoria/#minecraft')
  await expect(page.locator('#minecraft')).toBeInViewport()
  await expect(page.locator('.journey-lighting-viewport')).toBeAttached()
  await expect(page.locator('.journey-lighting canvas')).toHaveCount(0)
  expect(lighting).toEqual([])
})

test('Bella Massa usa as imagens geradas após hidratar o export estático', async ({ page }) => {
  const pngs = []
  page.on('request', request => {
    const path = new URL(request.url()).pathname
    if (/\/projects\/padaria\/images\/.*\.png$/.test(path)) pngs.push(path)
  })
  await page.goto('/projects/padaria/')
  await expect(page.getByRole('status').filter({ hasText: 'Preparando delícias' })).toHaveCount(0)
  const cover = page.locator('img[src$="/hero-bread.webp"]')
  await expect(cover).toHaveJSProperty('complete', true)
  expect(await cover.evaluate(image => image.naturalWidth)).toBe(1024)
  const gallery = page.locator('#galeria img').first()
  await gallery.scrollIntoViewIfNeeded()
  await expect(gallery).toHaveAttribute('src', /gallery-1\.webp$/)
  await expect.poll(() => gallery.evaluate(image => image.naturalWidth)).toBe(1024)
  expect(pngs).toEqual([])
})
