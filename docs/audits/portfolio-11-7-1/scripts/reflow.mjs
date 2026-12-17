/* global document, window, getComputedStyle, requestAnimationFrame, URL, process */
import { chromium, firefox, webkit } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const phase = process.argv[2]
const origin = process.env.AUDIT_ORIGIN ?? (phase === 'before' ? 'http://127.0.0.1:4597' : 'http://127.0.0.1:4599')
const paths = ['/projetos/', '/en/projects/', '/habilidades/', '/en/skills/', '/habilidades/soft-skills/', '/en/skills/soft-skills/']
const sizes = [[320, 768], [390, 844], [640, 768], [820, 1180], [1280, 900], [1440, 900]]
const scales = [100, 125, 150, 200]
const records = []

for (const [name, engine, channel] of [['Edge', chromium, 'msedge'], ['Chromium', chromium], ['Firefox', firefox], ['WebKit', webkit]]) {
  if (phase === 'before' && name !== 'Edge') continue
  const browser = await engine.launch({ channel })
  try {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ reducedMotion: 'reduce', colorScheme: theme })
      for (const path of paths) {
        await page.goto(origin + path)
        await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height })
          for (const scale of scales) {
            const result = await page.evaluate(async scale => {
              document.documentElement.style.fontSize = scale === 100 ? '' : `${scale}%`
              window.scrollTo(0, 0)
              await document.fonts.ready
              await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
              const root = document.documentElement
              const brand = document.querySelector('header .wordmark span')
              const brandText = document.createRange()
              brandText.selectNodeContents(brand)
              const actions = document.querySelectorAll('.header-actions > :not([hidden])')
              const right = root.clientWidth
              const overlap = [...brandText.getClientRects()].some(text => [...actions].some(control => {
                const rect = control.getBoundingClientRect()
                return rect.width > 0 && text.right > rect.left + 1 && text.left < rect.right - 1 && text.bottom > rect.top + 1 && text.top < rect.bottom - 1
              }))
              const main = document.querySelector('main')
              const sections = [...main.querySelectorAll(':scope > *, :scope > div > section, .project-card, .tech-category')]
                .filter(node => node.scrollWidth - node.clientWidth > 1).slice(0, 8)
                .map(node => ({ name: node.className, inner: node.clientWidth, scroll: node.scrollWidth }))
              const search = main.querySelector('.catalog-controls input[type="search"]')
              const sort = main.querySelector('.catalog-controls select')
              const inputStyle = search && getComputedStyle(search)
              const controls = search && sort ? {
                searchTextWidth: search.clientWidth - parseFloat(inputStyle.paddingLeft) - parseFloat(inputStyle.paddingRight),
                sortLabelWidth: sort.closest('label').clientWidth, sortWidth: sort.clientWidth,
              } : null
              window.scrollTo(10000, 0)
              const scroll = window.scrollX
              window.scrollTo(0, 0)
              return { root: root.scrollWidth, viewport: right, scroll, overlap, sections, controls, fontSize: getComputedStyle(root).fontSize }
            }, scale)
            records.push({ name, theme, path, width, height, scale, ...result })
            if (name === 'Edge' && theme === 'light' && !path.startsWith('/en/') &&
              ((width === 640 && scale === 200) || (width === 1280 && scale === 100))) {
              await page.screenshot({ path: `docs/audits/portfolio-11-7-1/evidence/${phase}-${path.replaceAll('/', '-').slice(1, -1)}-${width}-${scale}.png` })
            }
          }
        }
      }
      await page.close()
    }
  } finally { await browser.close() }
  await writeFile(new URL(`../data/reflow-${phase}.json`, import.meta.url), JSON.stringify(records, null, 2) + '\n')
}
