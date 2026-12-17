/* global document, window, requestAnimationFrame, URL, process */
import { chromium, firefox } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const records = []
for (const [engine, options] of [[chromium, { channel:'msedge' }], [firefox, {}]]) {
  const browser = await engine.launch(options)
  const label = engine.name()
  try {
    const page = await browser.newPage({ viewport: { width: 640, height: 768 }, reducedMotion: 'reduce' })
    for (const path of ['/projetos/','/en/projects/','/habilidades/','/en/skills/']) {
      await page.goto(origin + path)
      await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
      const reading = await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise(resolve => requestAnimationFrame(resolve))
        const width = document.documentElement.clientWidth
        const candidates = [...document.querySelectorAll('main *')].filter(node => ['string','object'].includes(typeof node.className))
          .map(node => {
            const box = node.getBoundingClientRect()
            return { tag: node.tagName, className: node.getAttribute('class') || '', right: Math.round(box.right), width: Math.round(box.width) }
          }).filter(node => node.width > 0 && node.right > width + 1).sort((a,b) => b.right-a.right).slice(0, 15)
        window.scrollTo({ left: 9999, top: 0, behavior: 'instant' })
        const actualScroll = window.scrollX
        window.scrollTo({ left: 0, top: 0, behavior: 'instant' })
        return { width, root: document.documentElement.scrollWidth, candidates, actualScroll }
      })
      records.push({ browser: label, path, ...reading })
      if (label === 'chromium' && ['/projetos/','/habilidades/'].includes(path)) {
        await page.screenshot({ path: 'docs/audits/portfolio-11-7/evidence/screenshots/text-resize-' + path.replaceAll('/','') + '.png' })
      }
    }
  } finally { await browser.close() }
}
await writeFile(new URL('../data/text-resize.json', import.meta.url), JSON.stringify(records, null, 2) + '\n')
