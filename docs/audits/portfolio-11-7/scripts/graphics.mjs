/* global document, getComputedStyle, matchMedia, process, URL */
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const results = []
for (const profile of ['normal', 'webgl-disabled', 'reduced-motion']) {
  const browser = await chromium.launch({ channel: 'msedge', args: profile === 'webgl-disabled' ? ['--disable-webgl'] : [] })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark',
      reducedMotion: profile === 'reduced-motion' ? 'reduce' : 'no-preference' })
    const session = await page.context().newCDPSession(page)
    let layers = null
    session.on('LayerTree.layerTreeDidChange', event => { layers = event.layers ?? [] })
    await session.send('LayerTree.enable')
    const paths = profile === 'normal' ? ['/', '/sobre/trajetoria/', '/servicos/'] : ['/sobre/trajetoria/']
    for (const path of paths) {
      const errors = []
      const onError = error => errors.push(error.message)
      page.on('pageerror', onError)
      try {
        layers = null
        await page.goto(origin + path, { waitUntil: 'load' })
        await page.waitForTimeout(1100)
        const render = await page.evaluate(() => {
          const nodes = [...document.querySelectorAll('main, main *')]
          const canvas = document.createElement('canvas')
          const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
          const webgl = Boolean(gl)
          gl?.getExtension('WEBGL_lose_context')?.loseContext()
          let blur = 0, backdrop = 0, transforms = 0
          for (const node of nodes) {
            const style = getComputedStyle(node)
            blur += Number(style.filter.includes('blur('))
            backdrop += Number(style.backdropFilter !== 'none' && Boolean(style.backdropFilter))
            transforms += Number(style.transform !== 'none')
          }
          return { webgl, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, blur, backdrop, transforms,
            title: document.querySelector('h1')?.textContent?.trim(), mainCanvases: document.querySelectorAll('main canvas').length,
            headings: [...document.querySelectorAll('main h2')].map(node => node.textContent.trim()),
            runningAnimations: document.getAnimations().filter(animation => animation.playState === 'running').length }
        })
        const paintedLayers = layers?.filter(layer => layer.drawsContent)
        const paintReasons = []
        for (const layer of paintedLayers?.slice(0, 20) ?? []) {
          const reasons = await session.send('LayerTree.compositingReasons', { layerId: layer.layerId }).catch(() => null)
          if (reasons) paintReasons.push(reasons.compositingReasonIds)
        }
        results.push({ profile, path, ...render, layerCount: layers?.length ?? null, paintedLayers: paintedLayers?.length ?? null, paintReasons, errors })
        if (profile === 'webgl-disabled') await page.screenshot({ path: 'docs/audits/portfolio-11-7/evidence/screenshots/journey-webgl-disabled.png' })
      } finally { page.off('pageerror', onError) }
    }
  } finally { await browser.close() }
}
await writeFile(new URL('../data/graphics.json', import.meta.url), JSON.stringify(results, null, 2) + '\n')
