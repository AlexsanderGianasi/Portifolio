/* global document, getComputedStyle, process, URL */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const folder = 'docs/audits/portfolio-11-7/evidence/accessibility/'
const browser = await chromium.launch({ channel: 'msedge' })
const samples = []
try {
  for (const theme of ['light','dark']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' })
    for (const [name, path, selector] of [['home-greeting','/','.hero-greeting'], ['service-lead','/servicos/','#services-page-title > .store-hero-word'],
      ['contact-badge','/contato/','.contact-availability-badge'], ['privacy','/contato/','#contact-privacy a']]) {
      await page.goto(origin + path)
      const target = page.locator(selector).first()
      await target.waitFor()
      await page.evaluate(() => document.fonts.ready)
      const rgb = await target.evaluate(node => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 1
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = getComputedStyle(node).color
        ctx.fillRect(0,0,1,1)
        return [...ctx.getImageData(0,0,1,1).data].slice(0,3)
      })
      const file = name + '-' + theme
      await target.screenshot({ path: folder + file + '.png' })
      await target.evaluate(node => {
        node.style.setProperty('color','transparent','important')
        node.style.setProperty('-webkit-text-fill-color','transparent','important')
        node.style.setProperty('text-shadow','none','important')
      })
      await target.screenshot({ path: folder + file + '-background.png' })
      samples.push({ name, path, selector, theme, foreground: rgb, file })
    }
    await page.close()
  }
} finally {
  await browser.close()
  await writeFile(new URL('../evidence/accessibility/contrast-samples.json', import.meta.url), JSON.stringify(samples, null, 2) + '\n')
}
