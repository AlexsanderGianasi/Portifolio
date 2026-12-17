/* global document, getComputedStyle, innerWidth, innerHeight, requestAnimationFrame, URL, process */
import { chromium } from '@playwright/test'
import { readdir, readFile, writeFile } from 'node:fs/promises'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const paths = [
  ['/', '/en.html'], ['/sobre/', '/en/about/'], ['/sobre/trajetoria/', '/en/about/journey/'],
  ['/projetos/', '/en/projects/'], ['/habilidades/', '/en/skills/'], ['/habilidades/soft-skills/', '/en/skills/soft-skills/'],
  ['/servicos/', '/en/services/'], ['/contato/', '/en/contact/'],
]
const sizes = {
  desktop: [[1024,768],[1280,720],[1366,768],[1440,900],[1536,864],[1600,900],[1920,1080],[2560,1440],[3840,2160],[2560,1080],[3440,1440]],
  portrait: [[320,568],[360,640],[360,800],[375,667],[375,812],[390,844],[393,852],[412,915],[414,896],[430,932],[480,854]],
  landscape: [[568,320],[640,360],[667,375],[800,360],[844,390],[932,430]],
  tablet: [[600,960],[768,1024],[800,1280],[820,1180],[834,1194],[912,1368],[1024,768],[1024,1366],[1180,820],[1194,834],[1280,800]],
}
const breakpoints = new Set()
for (const file of (await readdir('src')).filter(name => name.endsWith('.css'))) {
  const css = await readFile('src/' + file, 'utf8')
  for (const [, value, unit] of css.matchAll(/(?:width\s*[:<>]=?\s*)([\d.]+)(rem|px)/g)) {
    const pixel = Math.round(Number(value) * (unit === 'rem' ? 16 : 1))
    if (pixel >= 321 && pixel <= 1439) for (const offset of [-1, 0, 1]) breakpoints.add(pixel + offset)
  }
}
const sweep = [...new Set([...Array.from({ length: 36 }, (_, index) => 320 + index * 32), ...breakpoints])].sort((a,b) => a-b)
const browser = await chromium.launch({ channel: 'msedge' })
const rows = []
const screenshots = []
const capture = async (page, name) => {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].filter(img => {
      const box = img.getBoundingClientRect()
      return box.bottom > 0 && box.top < innerHeight && box.width > 0
    }).map(img => img.decode().catch(() => {})))
  })
  await page.screenshot({ path: 'docs/audits/portfolio-11-7/evidence/screenshots/' + name + '.png', animations: 'disabled' })
  screenshots.push(name)
}
async function measure(page, size, path, category, theme) {
  const [width, height] = size
  await page.setViewportSize({ width, height })
  const dimensions = await page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const root = document.documentElement
    const controls = [...document.querySelectorAll('main :is(a,button,input,select,textarea,summary), header :is(a,button,summary)')]
    const hits = []
    const narrow = []
    for (const target of controls) {
      const box = target.getBoundingClientRect()
      const x = box.x + box.width / 2, y = box.y + box.height / 2
      if (!box.width || !box.height || target.closest('[inert],[aria-hidden="true"]') || x < 0 || x >= innerWidth ||
        y < 0 || y >= innerHeight || getComputedStyle(target).visibility !== 'visible') continue
      const top = document.elementFromPoint(x, y)
      if (!top) continue
      const label = (target.getAttribute('aria-label') || target.labels?.[0]?.textContent || target.textContent || target.tagName).trim().slice(0,100)
      if (target.contains(top) && (box.width < 24 || box.height < 24)) narrow.push({ label, width: Math.round(box.width), height: Math.round(box.height) })
      if (!target.contains(top) && top.closest('.portfolio-mascot')) hits.push({ label, x: Math.round(x), y: Math.round(y) })
    }
    const whatsapp = document.querySelector('.contact-hero-actions a[href*="wa.me"]')?.getBoundingClientRect()
    return { viewport: root.clientWidth, scroll: root.scrollWidth, body: document.body.scrollWidth, appliedTheme: root.dataset.theme ?? 'light',
      hits, narrow, whatsappBottom: whatsapp ? Math.round(whatsapp.bottom) : null }
  })
  rows.push({ width, height, path, category, theme, ...dimensions })
}

try {
  for (const [index, variants] of paths.entries()) for (const [locale, path] of variants.entries()) {
    const page = await browser.newPage({ reducedMotion: 'reduce', colorScheme: 'light', hasTouch: true })
    try {
      await page.goto(origin + path)
      await page.locator('h1').first().waitFor()
      for (const theme of ['light','dark']) {
        await page.emulateMedia({ colorScheme: theme })
        for (const [category, combinations] of Object.entries(sizes)) for (const size of combinations) {
          const [width,height] = size
          await measure(page, size, path, category, theme)
          if (theme === (locale === 0 ? 'dark' : 'light') && ((width === 1440 && height === 900) ||
            (width === 390 && height === 844) || (width === 820 && height === 1180))) {
            await capture(page, `page-${index}-${locale}-${width}`)
          }
        }
      }
      if ([0,2,3,4,5,6,7].includes(index)) {
        for (const width of sweep) await measure(page, [width, 780], path, 'sweep', 'dark')
      }
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
  await writeFile(new URL('../data/responsive.json', import.meta.url), JSON.stringify({ sizes, sweep, rows, screenshots }, null, 2) + '\n')
}
