import { lstat, open, realpath, rename, unlink, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { isAbsolute, join, relative } from 'node:path'
import { projectEntries, projectGroups, projectKinds, projectStages, projectStatus, publishedEntries } from '../src/portfolio-projects.ts'
import { projectDrafts } from '../src/project-drafts.ts'
import { services } from '../src/commercial.ts'
import { readRegistry, scanProjects } from './project-import.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const uploads = join(root, 'uploads')
const registryPath = join(root, 'docs', 'project-imports.json')
const [command, ...args] = process.argv.slice(2)
const reviewStates = ['pending-review', 'ready', 'blocked']
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const riskyPath = /(?:^|\/)(?:uploads|\.git|node_modules|\.env[^/]*)($|\/)|[?#%\\]/i
const localAsset = /^\.\/(?:assets|images)\/[\w./-]+\.(?:avif|gif|jpe?g|png|svg|webp)$/i
const localDemo = /^\.\/projects\/[a-z0-9-]+\/$/

function validPublicUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password &&
      url.hostname.includes('.') && !/^(?:\d+(?:\.\d+){3})$|\.(?:local|test|localhost|internal)$/i.test(url.hostname)
  } catch { return false }
}

async function validate(registry) {
  const errors = []
  const ids = new Set()
  const slugs = new Set()
  if (publishedEntries.some(({ published }) => !published) || projectDrafts.some(({ published }) => published)) {
    errors.push('Use project-drafts.ts para rascunhos e portfolio-projects.ts para projetos publicados.')
  }
  const localized = (value) => ['pt', 'en'].every((key) => typeof value?.[key] === 'string' && value[key].trim())
  for (const entry of projectEntries) {
    const { id, slug, title, description, category, status, kind, stage, technologies, group, image, gallery = [] } = entry
    const key = slug || '(sem slug)'
    if (!validSlug.test(id) || ids.has(id)) errors.push(`${key}: ID inválido ou duplicado`)
    if (!validSlug.test(slug) || slugs.has(slug)) errors.push(`${key}: slug inválido ou duplicado`)
    ids.add(id)
    slugs.add(slug)
    if (!title?.trim() || !localized(description) || !localized(category) || !localized(entry.fullDescription)) errors.push(`${key}: conteúdo bilíngue incompleto`)
    if (!Object.hasOwn(projectStatus, status) || !Object.hasOwn(projectKinds, kind) || !Object.hasOwn(projectStages, stage) ||
      !group?.length || group.some((item) => !Object.hasOwn(projectGroups, item))) errors.push(`${key}: classificação inválida`)
    if (!Array.isArray(technologies) || !technologies.length || technologies.some((item) => !item.trim()) || new Set(technologies).size !== technologies.length) errors.push(`${key}: tecnologias inválidas`)
    for (const date of [entry.createdAt, entry.updatedAt].filter(Boolean)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) errors.push(`${key}: data inválida`)
    }
    if (typeof entry.published !== 'boolean' || (entry.featuredOrder !== undefined && (!Number.isInteger(entry.featuredOrder) || entry.featuredOrder < 1))) errors.push(`${key}: estado de publicação ou destaque inválido`)
    if (entry.demoUrl && !validPublicUrl(entry.demoUrl) && !localDemo.test(entry.demoUrl)) errors.push(`${key}: demonstração inválida`)
    for (const url of [entry.publicUrl, entry.repositoryUrl, entry.documentationUrl].filter(Boolean)) {
      if (!validPublicUrl(url)) errors.push(`${key}: link público inválido`)
    }
    if (entry.demoUrl && localDemo.test(entry.demoUrl)) {
      const relative = entry.demoUrl.slice(2)
      const found = await Promise.all([relative, 'public/' + relative].map((dir) => lstat(join(root, dir, 'index.html')).catch(() => null)))
      if (!found.some((file) => file?.isFile())) errors.push(`${key}: entrada da demonstração local ausente`)
    }
    for (const asset of [image, ...gallery].filter(Boolean)) {
      if (!localAsset.test(asset.src) || riskyPath.test(asset.src) || asset.src.split('/').includes('..') ||
        !Number.isInteger(asset.width) || !Number.isInteger(asset.height) || asset.width < 1 || asset.height < 1 || !localized(asset.alt)) {
        errors.push(`${key}: imagem inválida`)
        continue
      }
      const path = asset.src.slice(2)
      const base = path.startsWith('assets/') ? 'assets' : 'public'
      const file = join(root, base === 'assets' ? path : 'public/' + path)
      const [resolved, allowed] = await Promise.all([file, join(root, base)].map((item) => realpath(item).catch(() => '')))
      const location = relative(allowed, resolved)
      if (!resolved || !allowed || location.startsWith('..') || isAbsolute(location) ||
          !(await lstat(resolved).catch(() => null))?.isFile()) errors.push(`${key}: imagem ausente ou fora da pasta de assets (${asset.src})`)
    }
    for (const section of [...(entry.commercial ?? []), ...(entry.technical ?? [])]) {
      if (!localized(section.title) || (section.text && !localized(section.text)) || section.items?.some((item) => !localized(item)) ||
        (!section.text && !section.items?.length)) errors.push(`${key}: seção incompleta`)
    }
    for (const section of entry.stack ?? []) {
      if (!localized(section.title) || !section.tools?.length ||
        section.tools.some(({ name, usage, rationale }) => !technologies.includes(name) || !localized(usage) || (rationale && !localized(rationale)))) errors.push(`${key}: stack detalhada inválida`)
    }
    if (entry.features && (entry.features.pt.length !== entry.features.en.length ||
      entry.features.pt.some((feature, index) => !localized({ pt: feature, en: entry.features.en[index] })))) errors.push(`${key}: funcionalidades bilíngues incompletas`)
    if (entry.relatedServices?.some((slug) => !services.some((service) => service.slug === slug))) errors.push(`${key}: serviço relacionado desconhecido`)
  }
  const sources = new Set()
  const owners = new Set()
  if (registry.version !== 1 || !Array.isArray(registry.entries)) errors.push('Registro de importações inválido')
  else for (const entry of registry.entries) {
    const { source, slug, fingerprint, review, report } = entry
    if (typeof source !== 'string' || !source.trim() || source === '.' || source === '..' || /[\\/]/.test(source) || sources.has(source) ||
      !validSlug.test(slug) || owners.has(slug) || !/^[a-f\d]{64}$/.test(fingerprint) ||
      !reviewStates.includes(review) || !/^docs\/project-imports\/[a-z0-9-]+\.md$/.test(report)) {
      errors.push(`Registro inválido: ${slug}`)
    } else if (!(await lstat(join(root, report)).catch(() => null))?.isFile()) errors.push(`Relatório ausente: ${report}`)
    if (review === 'ready' && !slugs.has(slug)) errors.push(`Cadastro ausente: ${slug}`)
    sources.add(source)
    owners.add(slug)
  }
  if (errors.length) throw new Error(errors.join('\n'))
  return `${projectEntries.length} projetos e ${registry.entries.length} registros validados.`
}

function report(rows) {
  if (!rows.length) return console.log('Nenhum projeto em uploads/.')
  console.table(rows.map(({ source, slug, status, sensitive, published, files }) => ({
    origem: source, slug, estado: status, arquivos: files?.length ?? 0, sensíveis: sensitive ?? 0, publicado: Boolean(published),
  })))
}

async function stableRows() {
  const registry = await readRegistry(registryPath)
  const first = await scanProjects(uploads, registry, projectEntries)
  await new Promise((done) => setTimeout(done, 800))
  const second = await scanProjects(uploads, registry, projectEntries)
  return second.map((row) => first.some((item) => item.source === row.source && item.fingerprint === row.fingerprint)
    ? row : { ...row, status: 'incomplete' })
}

async function record(registry) {
  const [source, slug, fingerprint, review, reportPath] = args
  if (!source || !validSlug.test(slug) || !/^[a-f\d]{64}$/.test(fingerprint) ||
    !reviewStates.includes(review) || !/^docs\/project-imports\/[a-z0-9-]+\.md$/.test(reportPath)) {
    throw new Error('Uso: pnpm projects:record <pasta> <slug> <fingerprint do scan> <pending-review|ready|blocked> <docs/project-imports/relatorio.md>')
  }
  const rows = await stableRows()
  const row = rows.find((item) => item.source === source)
  if (!row || row.incomplete || ['incomplete', 'source-missing'].includes(row.status) || row.fingerprint !== fingerprint ||
    (row.status === 'conflict' && slug === row.slug) ||
    (slug !== row.slug && (registry.entries.some((item) => item.source === source) || rows.some((item) => item.source !== source && item.slug === slug)))) {
    throw new Error('A origem mudou, está incompleta ou conflita com outro registro. Execute o scan novamente.')
  }
  const old = registry.entries.find((item) => item.source === source)
  if (old?.fingerprint === fingerprint && old.review === review && old.report === reportPath) return console.log('Registro já atualizado.')
  const now = new Date().toISOString()
  const item = { source, slug, fingerprint, review, report: reportPath, importedAt: old?.importedAt ?? now, analyzedAt: now,
    history: [...(old?.history ?? []), ...(old ? [{ fingerprint: old.fingerprint, analyzedAt: old.analyzedAt, review: old.review }] : [])] }
  const next = { ...registry, entries: [...registry.entries.filter((entry) => entry.source !== source), item].sort((a, b) => a.source.localeCompare(b.source)) }
  await validate(next)
  const temporary = `${registryPath}.${process.pid}.tmp`
  await writeFile(temporary, JSON.stringify(next, null, 2) + '\n', { flag: 'wx' })
  await rename(temporary, registryPath)
  console.log(`Registrado: ${source} → ${slug} (${review}).`)
}

try {
  const registry = await readRegistry(registryPath)
  if (command === 'validate') console.log(await validate(registry))
  else if (command === 'record') {
    const path = registryPath + '.lock'
    const lock = await open(path, 'wx')
    try { await record(await readRegistry(registryPath)) }
    finally { await lock.close(); await unlink(path) }
  }
  else if (command === 'status' || command === 'scan') {
    const rows = command === 'scan' ? await stableRows() : await scanProjects(uploads, registry, projectEntries)
    if (args.includes('--json')) console.log(JSON.stringify(rows, null, 2))
    else report(rows)
  } else if (command === 'watch') {
    console.log('Monitoramento local ativo. Ctrl+C encerra.')
    let previous = ''
    for (;;) {
      const rows = await stableRows()
      const current = JSON.stringify(rows)
      if (current !== previous) report(rows)
      previous = current
      await new Promise((done) => setTimeout(done, 2200))
    }
  } else throw new Error('Comandos: scan, status, validate, watch, record.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
