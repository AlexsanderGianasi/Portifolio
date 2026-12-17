/* global chrome, document, window, URL */
import { chromium } from '@playwright/test'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const sandbox = await mkdtemp(join(tmpdir(), 'portfolio-native-zoom-'))
const extension = join(sandbox, 'extension')
await mkdir(extension)
await writeFile(join(extension, 'manifest.json'), JSON.stringify({
  name: 'Portfolio local zoom check', version: '1.0', manifest_version: 3,
  background: { service_worker: 'zoom.js' }, permissions: ['tabs'],
}))
await writeFile(join(extension, 'zoom.js'), 'chrome.runtime.onInstalled.addListener(() => {});')
const context = await chromium.launchPersistentContext(join(sandbox, 'profile'), {
  channel: 'chromium', viewport: null, reducedMotion: 'reduce',
  args: ['--window-size=1280,960', `--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
})
const results = []
try {
  const zoom = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker', { timeout: 8000 })
  const page = context.pages()[0] ?? await context.newPage()
  for (const path of ['/projetos/', '/en/projects/', '/habilidades/', '/en/skills/']) {
    await page.goto('http://127.0.0.1:4599' + path)
    await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
    for (const factor of [1, 1.25, 1.5, 2, 4]) {
      const actual = await zoom.evaluate(async ({ url, factor }) => {
        const tab = (await chrome.tabs.query({})).find(tab => tab.url === url)
        if (!tab) throw new Error(`No local tab at ${url}`)
        await chrome.tabs.setZoom(tab.id, factor)
        return chrome.tabs.getZoom(tab.id)
      }, { url: page.url(), factor })
      await page.waitForFunction(factor => Math.abs(window.devicePixelRatio - factor) < .06, factor)
      const layout = await page.evaluate(() => ({ dpr: window.devicePixelRatio, viewport: document.documentElement.clientWidth,
        screen: window.innerWidth, scrollWidth: document.documentElement.scrollWidth, heading: document.querySelector('h1').textContent,
        viewportHeight: window.innerHeight }))
      results.push({ path, factor, actual, ...layout })
    }
  }
} finally {
  await context.close()
  await writeFile(new URL('../data/native-zoom.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
}
