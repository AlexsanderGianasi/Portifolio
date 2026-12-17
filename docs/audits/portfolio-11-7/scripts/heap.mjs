/* global process, console, setTimeout, URL */
import { writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'
import { save } from './collect.mjs'

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL ?? 'msedge' })
const origin = process.env.AUDIT_ORIGIN ?? 'http://127.0.0.1:4598'
const evidence = new URL('../evidence/traces/', import.meta.url)
const limit = Number(process.argv[2] ?? 50)
const historical = path => origin + path
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

const flows = {
  preview: {
    path: '/projetos/',
    async cycle(page) {
      await page.locator('[data-showcase-slug="odontoflow"] .showcase-front [aria-haspopup="dialog"]').press('Enter')
      const project = page.getByRole('dialog', { name: 'OdontoFlow', exact: true })
      await project.locator('.case-gallery').getByRole('button', { name: /Interagir/ }).click()
      const frame = page.locator('dialog[open] iframe')
      await frame.contentFrame().locator('.hero-actions').waitFor()
      await page.getByRole('dialog', { name: /Versão mobile interativa/ }).getByRole('button', { name: /Fechar/ }).click()
      await frame.waitFor({ state: 'detached' })
      await page.keyboard.press('Escape')
      await project.waitFor({ state: 'hidden' })
    },
  },
  navigation: {
    path: '/',
    async cycle(page) {
      await page.goto(historical('/contato/'), { waitUntil: 'load' })
      await page.locator('.header-actions .language').press('Enter')
      await page.waitForURL('**/en/contact/', { waitUntil: 'load' })
      await page.goto(historical('/'), { waitUntil: 'load' })
    },
  },
}

async function heapSnapshot(session, name) {
  const pieces = []
  const capture = ({ chunk }) => pieces.push(chunk)
  session.on('HeapProfiler.addHeapSnapshotChunk', capture)
  try {
    await session.send('HeapProfiler.takeHeapSnapshot', { exposeInternals: true })
  } finally {
    session.off('HeapProfiler.addHeapSnapshotChunk', capture)
  }
  const source = pieces.join('')
  const file = name + '.heapsnapshot.gz'
  await writeFile(new URL(file, evidence), gzipSync(source))
  const { snapshot, nodes, strings, edges } = JSON.parse(source)
  const fields = snapshot.meta.node_fields
  const detachedness = fields.indexOf('detachedness')
  const nodeName = fields.indexOf('name')
  const selfSize = fields.indexOf('self_size')
  const detached = {}
  const detachedOffsets = []
  let shallowBytes = 0
  for (let offset = 0; detachedness >= 0 && offset < nodes.length; offset += fields.length) {
    if (nodes[offset + detachedness] !== 2) continue
    const tag = strings[nodes[offset + nodeName]]
    detached[tag] = (detached[tag] ?? 0) + 1
    shallowBytes += nodes[offset + selfSize]
    detachedOffsets.push(offset)
  }
  const rootPaths = retainingPaths(snapshot.meta, nodes, edges, strings, detachedOffsets)
  return { file, nodes: snapshot.node_count, edges: snapshot.edge_count, detached, detachedShallowBytes: shallowBytes, rootPaths }
}

function retainingPaths(meta, nodes, edges, strings, targets) {
  if (!targets.length) return []
  const stride = meta.node_fields.length
  const edgeStride = meta.edge_fields.length
  const edgeCount = meta.node_fields.indexOf('edge_count')
  const name = meta.node_fields.indexOf('name')
  const selfSize = meta.node_fields.indexOf('self_size')
  const type = meta.edge_fields.indexOf('type')
  const targetNode = meta.edge_fields.indexOf('to_node')
  const edgeName = meta.edge_fields.indexOf('name_or_index')
  const edgeTypes = meta.edge_types[type]
  const start = []
  for (let node = 0, edge = 0; node < nodes.length; node += stride) {
    start.push(edge)
    edge += nodes[node + edgeCount] * edgeStride
  }
  start.push(edges.length)
  const visited = new Map([[0, null]])
  const queue = [0]
  for (let index = 0; index < queue.length; index++) {
    const parent = queue[index]
    for (let edge = start[parent]; edge < start[parent + 1]; edge += edgeStride) {
      const kind = edgeTypes[edges[edge + type]]
      const child = edges[edge + targetNode] / stride
      if (kind === 'weak' || visited.has(child)) continue
      const label = edges[edge + edgeName]
      visited.set(child, { parent, kind, label: kind === 'element' || kind === 'hidden' ? label : strings[label] })
      queue.push(child)
    }
  }
  return targets.slice(0, 6).map(offset => {
    const target = offset / stride
    const path = []
    for (let node = target; visited.get(node);) {
      const { parent, kind, label } = visited.get(node)
      path.push({ node: strings[nodes[node * stride + name]], kind, label })
      node = parent
    }
    const reachable = new Uint8Array(nodes.length / stride)
    const without = [0]
    reachable[0] = 1
    for (let index = 0; index < without.length; index++) {
      const parent = without[index]
      for (let edge = start[parent]; edge < start[parent + 1]; edge += edgeStride) {
        const child = edges[edge + targetNode] / stride
        if (child === target || reachable[child] || edgeTypes[edges[edge + type]] === 'weak') continue
        reachable[child] = 1
        without.push(child)
      }
    }
    let strongGraphRetainedBytes = 0
    for (const node of queue) {
      if (!reachable[node]) strongGraphRetainedBytes += nodes[node * stride + selfSize]
    }
    return { path: path.reverse(), shallowBytes: nodes[offset + selfSize], strongGraphRetainedBytes }
  })
}

const results = {}
try {
  for (const [name, flow] of Object.entries(flows)) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    const session = await context.newCDPSession(page)
    const samples = []
    const snapshots = {}
    let completed = 0
    const sample = async step => {
      const listeners = await session.send('Runtime.evaluate', {
        expression: 'Object.fromEntries(Object.entries(getEventListeners(window)).map(([name,list])=>[name,list.length]))',
        includeCommandLineAPI: true, returnByValue: true,
      })
      samples.push({ step, completed, ...await session.send('Runtime.getHeapUsage'), ...await session.send('Memory.getDOMCounters'),
        frames: page.frames().length, domIframes: await page.locator('iframe').count(), listeners: listeners.result.value })
    }
    try {
      page.setDefaultTimeout(7500)
      await page.goto(historical(flow.path))
      await delay(950)
      await sample('initial')
      await flow.cycle(page)
      completed++
      await sample('warm')
      snapshots.warm = await heapSnapshot(session, name + '-warm')
      await session.send('HeapProfiler.startSampling', { samplingInterval: 32768 })
      for (; completed < limit;) {
        await flow.cycle(page)
        completed++
        if ([20, 50].includes(completed)) await sample('cycles')
      }
      await delay(3000)
      await sample('idle')
      const { profile } = await session.send('HeapProfiler.stopSampling')
      const allocation = name + '-allocations.json.gz'
      await writeFile(new URL(allocation, evidence), gzipSync(JSON.stringify(profile)))
      await session.send('HeapProfiler.collectGarbage')
      await sample('diagnostic-gc')
      snapshots.final = await heapSnapshot(session, name + '-final')
      results[name] = { completed, samples, snapshots, allocation }
    } catch (error) {
      results[name] = { completed, samples, snapshots, error: String(error) }
    } finally {
      await context.close()
      await save('heap-analysis.json', { limit, flows: results })
      console.log(name, completed, results[name].error ?? 'ok')
    }
  }
} finally {
  await browser.close()
}



