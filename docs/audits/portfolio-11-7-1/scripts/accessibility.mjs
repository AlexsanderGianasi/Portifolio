/* global document, window, process, URL */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const axe = join(process.env.AUDIT_TOOLS ?? join(tmpdir(), 'portfolio-11-tools/node_modules'), 'axe-core/axe.min.js')
const browser = await chromium.launch({ channel: 'msedge' })
const rows = []
try {
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: 640, height: 768 }, colorScheme: theme, reducedMotion: 'reduce' })
    try {
      for (const path of ['/projetos/', '/en/projects/', '/habilidades/', '/en/skills/', '/contato/', '/en/contact/', '/servicos/', '/en/services/']) {
        await page.goto('http://127.0.0.1:4599' + path)
        await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
        const form = path.includes('contat') || path.includes('contact') || path.includes('servic')
        if (path.includes('servic')) await page.locator('#store-quote-form > summary').click()
        if (!form) await page.addStyleTag({ content: 'html { font-size: 200% }' })
        await page.addScriptTag({ path: axe })
        const scope = form ? '#contact-form' : 'main'
        const result = await page.evaluate(async scope => {
          await document.fonts.ready
          const findings = await window.axe.run(scope, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })
          const records = entries => entries.map(({ id, impact, nodes }) => ({ id, impact, nodes: nodes.map(node => node.target) }))
          return { violations: records(findings.violations), incomplete: records(findings.incomplete) }
        }, scope)
        rows.push({ path, theme, scope, ...result })
        if (theme === 'light' && ['/contato/', '/en/services/'].includes(path)) {
          await page.locator('#contact-unavailable').scrollIntoViewIfNeeded()
          await page.screenshot({ path: `docs/audits/portfolio-11-7-1/evidence/after-contact-${path.split('/').filter(Boolean).join('-')}.png` })
        }
      }
    } finally { await page.close() }
  }
} finally { await browser.close() }

await writeFile(new URL('../data/axe.json', import.meta.url), JSON.stringify(rows, null, 2) + '\n')
