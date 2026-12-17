/* global process, URL, performance, document, HTMLCanvasElement */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const browser = await chromium.launch({ channel: 'msedge' })
const results = {}
const errorLog = page => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  return errors
}
async function contextFor(motion = 'reduce') {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: motion })
  await context.route(/^https?:\/\//, route => new URL(route.request().url()).origin === new URL(origin).origin
    ? route.continue() : route.abort())
  return context
}

const flows = {
  services: {
    path: '/servicos/',
    async cycle(page) {
      const card = page.locator('.store-card').first()
      await card.locator('.showcase-front button').first().press('Enter')
      await card.locator('.showcase-back [aria-haspopup=dialog]').press('Enter')
      const dialog = page.locator('.service-expanded')
      await dialog.waitFor()
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      await card.locator('.showcase-back button').first().press('Enter')
    },
  },
  projects: {
    path: '/projetos/',
    async cycle(page) {
      const card = page.locator('[data-showcase-slug="odontoflow"]')
      await card.locator('.showcase-front [aria-haspopup=dialog]').press('Enter')
      const dialog = page.getByRole('dialog', { name: 'OdontoFlow', exact: true })
      await dialog.waitFor()
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    },
  },
  mascot: {
    path: '/',
    async cycle(page, step) {
      await page.setViewportSize(step % 2 ? { width: 390, height: 844 } : { width: 1440, height: 900 })
      await page.getByRole('button', { name: 'Assistente do portfólio' }).press('Enter')
      const dialog = page.getByRole('dialog', { name: 'Atendimento por IA em breve' })
      await dialog.waitFor()
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    },
  },
  theme: {
    path: '/contato/',
    async cycle(page, step) {
      await page.getByRole('radio', { name: step % 2 ? 'Tema claro' : 'Tema escuro' }).check()
      await page.waitForFunction(dark => (document.documentElement.dataset.theme === 'dark') === dark, step % 2 === 0)
    },
  },
}

async function runFlow(name, flow) {
  const context = await contextFor()
  const page = await context.newPage()
  page.setDefaultTimeout(7500)
  const client = await context.newCDPSession(page)
  const errors = errorLog(page)
  const samples = []
  let completed = 0
  try {
    await page.goto(origin + flow.path)
    await page.locator('.portfolio-loading-screen').waitFor({ state: 'hidden' })
    samples.push({ step: 0, ...await client.send('Memory.getDOMCounters') })
    for (let step = 1; step <= 20; step++) {
      await flow.cycle(page, step)
      completed = step
      if ([1, 10, 20].includes(step)) samples.push({ step, ...await client.send('Memory.getDOMCounters'),
        frames: page.frames().length, focus: await page.locator(':focus').count() })
    }
    await client.send('HeapProfiler.collectGarbage')
    samples.push({ step: 'gc', ...await client.send('Memory.getDOMCounters') })
    results[name] = { completed, errors, samples }
  } catch (error) {
    results[name] = { completed, errors, samples, error: String(error) }
  } finally {
    await context.close()
    await writeFile(new URL('../data/stress.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
  }
}

try {
  for (const [name, flow] of Object.entries(flows)) await runFlow(name, flow)
  const context = await contextFor('no-preference')
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const timings = []
  const chapters = []
  const errors = errorLog(page)
  let completed = 0
  try {
    await page.goto(origin + '/sobre/trajetoria/')
    const stage = page.locator('[data-journey-stage]')
    const frames = await page.locator('.journey-index [data-journey-link]').evaluateAll(nodes => nodes.map(node => node.dataset.journeyLink))
    await stage.evaluate(node => {
      let start = 0
      const observer = new globalThis.MutationObserver(() => {
        if (node.hasAttribute('data-journey-passing')) start = performance.now()
        else if (start) {
          node.dataset.auditDuration = String(performance.now() - start)
          start = 0
        }
      })
      observer.observe(node, { attributes: true, attributeFilter: ['data-journey-passing'] })
    })
    for (const [step, slug] of [...frames.slice(1), ...frames.slice(0,-1).reverse(), ...frames.slice(1,3)].entries()) {
      const active = page.locator(`[data-journey-active][data-journey-frame="${slug}"]`)
      await page.locator(`.journey-index [data-journey-link="${slug}"]`).press('Enter')
      if (step === 2) {
        await page.setViewportSize({ width: 1024, height: 768 })
        await page.setViewportSize({ width: 1440, height: 900 })
      }
      await active.waitFor()
      await page.locator('[data-journey-passing]').waitFor({ state: 'detached' })
      timings.push(Number(await stage.getAttribute('data-audit-duration')))
      chapters.push(slug)
      completed++
    }
  } catch (error) {
    errors.push(String(error))
  } finally {
    results.journey = { completed, timings, chapters, errors }
    await context.close()
  }
  const fallback = await contextFor('reduce')
  try {
    await fallback.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.startsWith('webgl') ? null : original.call(this, type, ...args)
      }
    })
    const page = await fallback.newPage()
    await page.goto(origin + '/en/about/journey/')
    await page.locator('h1').first().waitFor()
    results.fallback = { activeCinematic: await page.locator('[data-cinematic]').count(),
      headings: await page.locator('main h1, main h2').allTextContents() }
  } finally {
    await fallback.close()
  }
} finally {
  await browser.close()
  await writeFile(new URL('../data/stress.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
}
