/* global document, window, URL, process */
import { chromium } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { writeFile } from 'node:fs/promises'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const axePath = join(process.env.AUDIT_TOOLS ?? join(tmpdir(), 'portfolio-11-tools/node_modules'), 'axe-core/axe.min.js')
const browser = await chromium.launch({ channel: 'msedge' })
const results = []
const rules = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
const paths = ['/', '/sobre/', '/sobre/trajetoria/', '/projetos/', '/projetos/hs-imas/tecnica/', '/habilidades/',
  '/habilidades/soft-skills/', '/servicos/', '/contato/', '/en.html', '/en/about/', '/en/about/journey/',
  '/en/projects/', '/en/projects/odontoflow/technical/', '/en/skills/', '/en/skills/soft-skills/',
  '/en/services/', '/en/contact/', '/en/unknown-audit/', '/projects/padaria/', '/projects/odontoflow/']

async function scan(page, path, theme, state = 'default') {
  await page.addScriptTag({ path: axePath })
  const result = await page.evaluate(async tags => {
    const axe = window.axe
    const scan = await axe.run({ runOnly: { type: 'tag', values: tags } })
    const trim = issues => issues.map(issue => ({ id: issue.id, impact: issue.impact, tags: issue.tags, nodes: issue.nodes.map(node => ({
      target: node.target, summary: node.failureSummary, html: node.html.slice(0, 360),
    })) }))
    return { version: scan.testEngine.version, passes: scan.passes.map(rule => rule.id),
      violations: trim(scan.violations), incomplete: trim(scan.incomplete), focus: document.activeElement?.tagName }
  }, rules)
  results.push({ path, theme, state, viewport: page.viewportSize(), ...result })
}

try {
  for (const theme of ['light','dark']) {
    const ctx = await browser.newContext({ viewport: { width: theme === 'dark' ? 1440 : 390, height: theme === 'dark' ? 900 : 844 },
      colorScheme: theme, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    for (const path of paths) {
      try {
        await page.goto(origin + path)
        await page.locator('h1').first().waitFor()
        await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
        await scan(page, path, theme)
      } catch (error) { results.push({ path, theme, error: String(error) }) }
    }
    for (const [path, state, activate] of [
      ['/', 'menu', async page => {
        await page.setViewportSize({ width: 390, height: 844 })
        await page.locator('.menu-toggle').press('Enter')
      }],
      ['/projetos/', 'flip', async page => {
        await page.locator('[data-showcase-slug="odontoflow"] button').first().press('Enter')
      }],
      ['/projetos/', 'preview', async page => {
        await page.locator('[data-showcase-slug="odontoflow"] .showcase-front [aria-haspopup=dialog]').press('Enter')
        await page.getByRole('dialog', { name: 'OdontoFlow', exact: true }).getByRole('button', { name: /^Interagir/ }).first().press('Enter')
        await page.locator('.case-mobile-preview[open] iframe').waitFor()
      }],
      ['/servicos/', 'guide', async page => {
        await page.locator('.store-card .showcase-front [aria-haspopup=dialog]').first().press('Enter')
        await page.locator('.service-expanded').waitFor()
      }],
      ['/contato/', 'opportunity', async page => {
        await page.getByRole('radio', { name: 'Tenho uma oportunidade profissional' }).check()
      }],
      ['/', 'mascot', async page => {
        await page.getByRole('button', { name: 'Assistente do portfólio' }).press('Enter')
        await page.getByRole('dialog').waitFor()
      }],
    ]) {
      try {
        await page.goto(origin + path)
        await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
        await activate(page)
        await scan(page, path, theme, state)
      } catch (error) { results.push({ path, theme, state, error: String(error) }) }
    }
    await ctx.close()
  }
} finally {
  await browser.close()
  await writeFile(new URL('../evidence/accessibility/axe.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
}
