import { expect, test } from '@playwright/test'

test('um gesto percorre o capítulo em dois segundos sem acumular a inércia', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/sobre/trajetoria/')
  const active = page.locator('[data-journey-active]')
  await expect(active).toHaveAttribute('data-journey-frame', 'curiosidade')
  await expect(page.getByRole('heading', { level: 1, name: 'Tudo começou com a curiosidade.' })).toBeInViewport()
  await expect(page.locator('[data-journey-current-count]')).toHaveText('01 / 10')
  await expect(page.locator('.portfolio-loading-screen')).toBeHidden()
  const visible = page.locator('[data-journey-visible]')
  const camera = () => visible.evaluateAll((frames) => frames.map((frame) => ({
    depth: parseFloat(frame.style.getPropertyValue('--scene-z')),
    width: Math.round(frame.querySelector('figure').getBoundingClientRect().width),
    words: Array.from(frame.querySelectorAll(':is(h1, h2) .journey-word'), (word) => globalThis.getComputedStyle(word).opacity),
  })))
  const [opening] = await camera()
  const stage = page.locator('[data-journey-stage]')
  await stage.evaluate((element) => {
    let start = 0
    const observer = new globalThis.MutationObserver(() => {
      if (element.hasAttribute('data-journey-passing')) start = performance.now()
      else if (start) {
        element.dataset.measuredDuration = String(performance.now() - start)
        observer.disconnect()
      }
    })
    observer.observe(element, { attributes: true, attributeFilter: ['data-journey-passing'] })
  })
  await page.mouse.move(700, 720)
  await page.mouse.wheel(0, 14)
  await expect(stage).toHaveAttribute('data-journey-target', 'minecraft')
  await expect(visible).toHaveCount(2)
  await expect.poll(async () => {
    const [near, far] = await camera()
    return near.width > opening.width * 1.15 && near.depth > 0 && far.depth < 0
      && [near, far].some(({ words }) => new Set(words).size > 1)
  }, { intervals: [25, 45, 65] }).toBe(true)
  await expect(active).toHaveAttribute('data-journey-frame', 'minecraft')
  await expect(page).toHaveURL(/\/sobre\/trajetoria\/#minecraft$/)
  const duration = Number(await stage.getAttribute('data-measured-duration'))
  expect(duration).toBeGreaterThanOrEqual(1700)
  expect(duration).toBeLessThan(2500)

  await page.waitForTimeout(220)
  await page.mouse.wheel(0, 460)
  const tail = stage.evaluate(async (stage) => {
    const start = performance.now()
    while (performance.now() - start < 2350) {
      stage.dispatchEvent(new globalThis.WheelEvent('wheel', { deltaY: 32, bubbles: true, cancelable: true }))
      await new Promise((resolve) => setTimeout(resolve, 36))
    }
  })
  await expect(stage).toHaveAttribute('data-journey-target', 'descoberta')
  await expect(active).toHaveAttribute('data-journey-frame', 'descoberta')
  await tail
  await expect(active).toHaveAttribute('data-journey-frame', 'descoberta')
  await expect(page.locator('[data-journey-passing]')).toHaveCount(0)
  await page.waitForTimeout(220)
  await page.mouse.wheel(0, -460)
  await expect(active).toHaveAttribute('data-journey-frame', 'minecraft')
  await page.keyboard.press('PageUp')
  await expect(active).toHaveAttribute('data-journey-frame', 'curiosidade')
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
  await expect(page.locator('.journey-index [data-journey-target]')).toHaveAttribute('data-journey-link', 'inteligencia-artificial')
  await expect(page.locator('[data-journey-visible]')).toHaveCount(2)
  await expect(page).toHaveURL(/\/en\/about\/journey\/#inteligencia-artificial$/)
  await expect(active).toHaveAttribute('data-journey-frame', 'inteligencia-artificial')
  await page.goBack()
  await expect(active).toHaveAttribute('data-journey-frame', 'primeiro-projeto')
  await page.goForward()
  await expect(active).toHaveAttribute('data-journey-frame', 'inteligencia-artificial')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('[data-cinematic]')).toHaveCount(0)
  await expect(page.locator('section#inteligencia-artificial')).toBeInViewport()
})

test.describe('trajetória por toque', () => {
  test.use({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true })

  test('permite ler um capítulo longo e só avança no gesto seguinte ao limite', async ({ page }) => {
    await page.goto('/sobre/trajetoria/#abertura')
    const active = page.locator('[data-journey-active]')
    await expect(active).toHaveAttribute('data-journey-frame', 'curiosidade')
    await expect(page.getByRole('heading', { level: 1, name: 'Tudo começou com a curiosidade.' })).toBeInViewport()
    expect(await active.evaluate((frame) => frame.scrollHeight - frame.clientHeight)).toBeGreaterThan(15)
    const touch = await page.context().newCDPSession(page)
    const swipe = async () => {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 180, y: 445 }] })
      for (const y of [424, 398, 368, 325, 287]) {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 180, y }] })
      }
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await swipe()
    await expect.poll(() => active.evaluate((frame) => frame.scrollTop)).toBeGreaterThan(10)
    await expect(active).toHaveAttribute('data-journey-frame', 'curiosidade')
    await page.waitForTimeout(250)
    await active.evaluate((frame) => frame.scrollTo({ top: frame.scrollHeight, behavior: 'instant' }))
    await swipe()
    await expect(page.locator('[data-journey-stage]')).toHaveAttribute('data-journey-target', 'minecraft')
    await expect(active).toHaveAttribute('data-journey-frame', 'minecraft')
  })
})
