import { expect, test } from '@playwright/test'

test('o palco reage à posição da rolagem nos dois sentidos', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/sobre/trajetoria/')
  const active = page.locator('[data-journey-active]')
  await expect(active).toHaveAttribute('data-journey-frame', 'abertura')
  const [middle, minecraft] = await page.evaluate(() => {
    const { document, scrollY, getComputedStyle } = globalThis
    const position = (id) => {
      const marker = document.getElementById(id)
      return marker.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(marker).scrollMarginTop)
    }
    const start = position('abertura')
    return [Math.round(start + (position('curiosidade') - start) * .67), Math.round(position('minecraft'))]
  })
  const scroll = (top) => page.evaluate((value) => globalThis.scrollTo({ top: value, behavior: 'instant' }), top)
  const visible = page.locator('[data-journey-visible]')
  const camera = () => visible.evaluateAll((frames) => frames.map((frame) => [
    frame.dataset.journeyFrame, frame.style.getPropertyValue('--scene-z'), frame.style.getPropertyValue('--scene-mask'),
  ]))

  await scroll(middle)
  await expect(visible).toHaveCount(2)
  const forward = await camera()
  expect(forward.every(([, depth, mask]) => depth !== '0px' && mask !== '0%')).toBe(true)
  await scroll(minecraft)
  await expect(active).toHaveAttribute('data-journey-frame', 'minecraft')
  await expect(page.locator('[data-journey-frame="abertura"]')).toHaveAttribute('inert', '')
  await scroll(middle)
  await expect.poll(camera).toEqual(forward)
})

test('capítulos diretos, histórico e modo leitura preservam o ponto da história', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/en/about/journey/#primeiro-projeto')
  const active = page.locator('[data-journey-active]')
  await expect(active).toHaveAttribute('data-journey-frame', 'primeiro-projeto')
  const mode = page.getByRole('button', { name: 'Reading mode' })
  await mode.click()
  await expect(mode).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-cinematic]')).toHaveCount(0)
  await expect(page.locator('section#primeiro-projeto')).toBeInViewport()
  await expect(page.getByRole('heading', { name: 'I’m still writing my story.' })).toBeVisible()
  await mode.click()
  await expect(active).toHaveAttribute('data-journey-frame', 'primeiro-projeto')
  await page.locator('.journey-index a[data-journey-link="inteligencia-artificial"]').press('Enter')
  await expect(page).toHaveURL(/#inteligencia-artificial$/)
  await expect(active).toHaveAttribute('data-journey-frame', 'inteligencia-artificial')
  await page.goBack()
  await expect(active).toHaveAttribute('data-journey-frame', 'primeiro-projeto')
  await page.goForward()
  await expect(active).toHaveAttribute('data-journey-frame', 'inteligencia-artificial')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('[data-cinematic]')).toHaveCount(0)
  await expect(page.locator('section#inteligencia-artificial')).toBeInViewport()
})
