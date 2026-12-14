/* global process, document, window, WebGL2RenderingContext, setTimeout, URL */
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { routes, save } from './collect.mjs'

const mode = process.argv[2]
const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4594'
const evidence = new URL('../evidence/', import.meta.url)
const channel = process.env.PLAYWRIGHT_CHANNEL ?? 'msedge'
const visibility = mode === 'visibility' || mode === 'visibility-native'
const ignoreDefaultArgs = mode === 'visibility-native'
  ? ['--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding']
  : undefined
const browser = await chromium.launch({ channel, headless: !visibility, ignoreDefaultArgs })
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
try {
  if (visibility) {
    const context = await browser.newContext()
    await context.addInitScript(() => {
      const draw = WebGL2RenderingContext.prototype.drawArrays
      const requestFrame = window.requestAnimationFrame
      const cancelFrame = window.cancelAnimationFrame
      window.visibilityAudit = { draws: 0, frames: 0, cancellations: 0, changes: [] }
      window.requestAnimationFrame = function (callback) {
        return requestFrame.call(this, time => {
          window.visibilityAudit.frames++
          callback(time)
        })
      }
      window.cancelAnimationFrame = function (frame) {
        window.visibilityAudit.cancellations++
        return cancelFrame.call(this, frame)
      }
      WebGL2RenderingContext.prototype.drawArrays = function (...args) {
        window.visibilityAudit.draws++
        return draw.apply(this, args)
      }
      document.addEventListener('visibilitychange', () => window.visibilityAudit.changes.push(document.visibilityState))
    })
    const page = await context.newPage()
    await page.goto(origin + routes.journey)
    await page.locator('[data-journey-step="1"]').press('Enter')
    await page.locator('[data-journey-active][data-journey-frame="minecraft"]').waitFor({ state: 'attached' })
    const sample = () => page.evaluate(() => ({
      ...window.visibilityAudit, state: document.visibilityState,
      chapter: document.querySelector('[data-journey-active]')?.getAttribute('data-journey-frame'),
    }))
    const foreground = await sample()
    const session = await context.newCDPSession(page)
    const { windowId } = await session.send('Browser.getWindowForTarget')
    const second = await context.newPage()
    await second.goto('about:blank')
    const otherSession = await context.newCDPSession(second)
    const { windowId: otherWindowId } = await otherSession.send('Browser.getWindowForTarget')
    await second.bringToFront()
    await delay(400)
    const backgroundStart = await sample()
    await delay(1800)
    const backgroundEnd = await sample()
    await second.close()
    await page.bringToFront()
    await delay(500)
    const restored = await sample()
    await session.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } })
    await delay(1000)
    const minimized = await sample()
    const { bounds } = await session.send('Browser.getWindowBounds', { windowId })
    await session.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } })
    await page.bringToFront()
    await delay(500)
    const afterRestore = await sample()
    await save(mode + '.json', {
      headed: true, foreground, backgroundStart, backgroundEnd, restored,
      hiddenConfirmed: backgroundStart.state === 'hidden' && backgroundEnd.state === 'hidden',
      minimized, afterRestore, bounds, sameWindow: windowId === otherWindowId,
      browser: browser.version(), ignoreDefaultArgs,
    })
  } else {
    const folder = new URL(mode + '/', evidence)
    await mkdir(folder, { recursive: true })
    for (const [key, path] of Object.entries(routes)) {
      for (const width of [390, 1440]) {
        const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 },
          colorScheme: key.endsWith('EN') ? 'light' : 'dark', reducedMotion: 'reduce' })
        const page = await context.newPage()
        try {
          await page.goto(origin + path, { waitUntil: 'load' })
          await page.evaluate(() => document.fonts.ready.then(() => undefined))
          await page.screenshot({ path: fileURLToPath(new URL(key + '-' + width + '.png', folder)),
            animations: 'disabled', timeout: 10000 })
        } finally {
          await context.close()
        }
      }
    }
    const profile = []
    const contexts = [
      ['/contato/', 'plain'],
      ['/contato/#contact-options', 'fragment'],
      ['/contato/?reason=quote#contact-form', 'intent'],
    ]
    for (const [path, key] of contexts) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
      try {
        await context.addInitScript(() => {
          const commits = []
          const navReads = []
          const width = Object.getOwnPropertyDescriptor(window.HTMLElement.prototype, 'offsetWidth')
          Object.defineProperty(window.HTMLElement.prototype, 'offsetWidth', {
            ...width,
            get() {
              if (this.closest('#main-nav')) navReads.push(this.tagName)
              return width.get.call(this)
            },
          })
          window.readAuditCommits = () => ({ commits, navReads })
          window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
            supportsFiber: true,
            inject: () => 1,
            onCommitFiberRoot: () => commits.push(window.performance.now()),
          }
        })
        const page = await context.newPage()
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        await page.goto(origin + path)
        await delay(700)
        profile.push({ key, ...await page.evaluate(() => window.readAuditCommits()), errors,
          languageHref: await page.locator('.header-actions .language').getAttribute('href') })
      } finally {
        await context.close()
      }
    }
    await save('react-commits-' + mode + '.json', profile)
    if (mode === 'after') {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
      await page.goto(origin)
      await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
      const marker = () => page.locator('#main-nav').getAttribute('data-marker')
      const mobile = await marker()
      await page.setViewportSize({ width: 1024, height: 900 })
      await page.locator('#main-nav[data-marker]').waitFor({ state: 'attached' })
      const desktop = await marker()
      await page.setViewportSize({ width: 390, height: 844 })
      await page.locator('#main-nav[data-marker]').waitFor({ state: 'detached' })
      await page.locator('.menu-toggle').press('Enter')
      await page.locator('#main-nav[data-open="true"]').waitFor()
      await save('responsive-marker.json', { mobile, desktop, openMobile: await marker(), keyboardOpened: true })
      await page.context().close()
    }
  }
} finally {
  await browser.close()
}

