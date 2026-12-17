/* global process, document */
import { chromium } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const font = await readFile('node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2')
const portrait = await readFile('public/images/profile/hero-transparent-880.webp')
const locale = process.argv[3] === 'en' ? 'en' : 'pt-BR'
const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.setContent(`<html lang="${locale}"><head><meta charset="utf-8"><style>
    @font-face { font-family: Jakarta; src: url(data:font/woff2;base64,${font.toString('base64')}); font-weight: 100 900; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #f7f7fc; background: #0b0b14; font: 650 34px Jakarta, sans-serif; }
    main { height: 630px; position: relative; display: grid; align-items: center; padding: 0 82px; isolation: isolate;
      background: radial-gradient(ellipse at 78% 68%, #402074, #18122c 45%, #0b0b14 76%); }
    h1 { margin: 0; font-size: 78px; line-height: 1.02; letter-spacing: -.055em; }
    h1 span { color: #c5a0ff; display: block; }
    p { margin: 24px 0 0; color: #ede5fc; font-size: 31px; letter-spacing: -.025em; }
    img { position: absolute; z-index: -1; right: 42px; bottom: 65px; width: 555px; height: auto; }
  </style></head><body><main><div><h1>Alexsander<span>Gianasi</span></h1><p>${locale === 'en' ? 'Front-end Developer' : 'Desenvolvedor Front-End'}</p></div>
  <img src="data:image/webp;base64,${portrait.toString('base64')}" alt=""></main></body></html>`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    type: 'jpeg', quality: 91,
    path: process.argv[2] ?? 'docs/audits/portfolio-11-6/evidence/share-card.jpg',
  })
} finally {
  await browser.close()
}
