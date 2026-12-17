/* global process, URL */
import { chromium, firefox, webkit } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const versions = {}
for (const [name, engine, options] of [
  ['edge', chromium, { channel: 'msedge' }], ['chromium', chromium, {}], ['firefox', firefox, {}], ['webkit', webkit, {}],
]) {
  const browser = await engine.launch(options)
  try {
    const page = await browser.newPage()
    const info = await page.evaluate(() => ({
      userAgent: globalThis.navigator.userAgent,
      webgl: Boolean(globalThis.document.createElement('canvas').getContext('webgl2')),
      backdrop: globalThis.CSS.supports('backdrop-filter', 'blur(1px)'),
    }))
    versions[name] = { version: browser.version(), headless: true, ...info }
  } finally { await browser.close() }
}
versions.node = process.version
await writeFile(new URL('../data/browser-versions.json', import.meta.url), JSON.stringify(versions, null, 2) + '\n')
