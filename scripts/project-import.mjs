import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { lstat, readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

const generated = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'coverage', '.cache', 'cache', 'logs', 'tmp', 'temp', '.turbo', '.vite', '__pycache__', '.venv', '.svelte-kit', '.nuxt', 'target', '.output', 'out', 'vendor'])
const temporary = /(?:\.(?:log|tmp|swp|part|bak|crdownload)$|^\.DS_Store$|^Thumbs\.db$|~$)/i
const privateFile = /(?:^\.env(?:\.|$)|^\.npmrc$|^\.netrc$|^id_(?:rsa|ed25519|ecdsa)(?:\.|$)|(?:secret|credentials|service-account)[-.\w]*\.(?:json|ya?ml|toml|ini)$|\.(?:pem|key|p12|pfx|sqlite3?|db)$)/i
const partial = /\.(?:part|tmp|crdownload)$/i
const registryFields = ['source', 'slug', 'fingerprint', 'review', 'report']

export const projectSlug = (name) => name.normalize('NFKD').replace(/\p{M}/gu, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function hashFile(file) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(file)) hash.update(chunk)
  return hash.digest('hex')
}

export async function snapshot(directory) {
  const files = []
  let sensitive = 0
  let incomplete = false
  async function walk(folder, prefix = '') {
    const children = await readdir(folder, { withFileTypes: true })
    for (const item of children.sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
      const path = join(folder, item.name)
      const relative = prefix + item.name
      if (item.isSymbolicLink()) continue
      if (item.isDirectory() && !generated.has(item.name.toLowerCase())) await walk(path, relative + '/')
      if (!item.isFile()) continue
      if (partial.test(item.name)) incomplete = true
      if (temporary.test(item.name)) continue
      const before = await lstat(path)
      const digest = await hashFile(path)
      const after = await lstat(path)
      if (before.size !== after.size || before.mtimeMs !== after.mtimeMs) incomplete = true
      if (privateFile.test(item.name)) sensitive += 1
      else files.push(relative)
      hashes.push([relative, digest])
    }
  }
  const hashes = []
  await walk(directory)
  return {
    fingerprint: createHash('sha256').update(JSON.stringify(hashes)).digest('hex'),
    files, sensitive, incomplete: incomplete || files.length === 0,
  }
}

export async function readRegistry(path) {
  let content
  try { content = await readFile(path, 'utf8') }
  catch (error) {
    if (error.code === 'ENOENT') return { version: 1, entries: [] }
    throw error
  }
  let registry
  try { registry = JSON.parse(content) }
  catch (error) { throw new Error('Leitura do registro de importações: corrija a sintaxe JSON antes de validar.', { cause: error }) }
  const problem = (location, expected, value) => {
    const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value
    return `Validação do registro de importações — ${location}: esperado ${expected}; recebido ${type}. Corrija a estrutura e execute pnpm projects:validate.`
  }
  if (!registry || typeof registry !== 'object' || Array.isArray(registry)) throw new Error(problem('raiz', 'objeto JSON', registry))
  if (registry.version !== 1) throw new Error(problem('version', 'a versão numérica 1', registry.version))
  if (!Array.isArray(registry.entries)) throw new Error(problem('entries', 'array de registros', registry.entries))
  const errors = []
  for (const [index, entry] of registry.entries.entries()) {
    const location = `entries[${index}]`
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      errors.push(problem(location, `objeto com ${registryFields.join(', ')}`, entry))
      continue
    }
    for (const field of registryFields) {
      if (typeof entry[field] !== 'string' || !entry[field].trim()) {
        errors.push(problem(`${location}.${field}`, 'texto obrigatório não vazio', entry[field]))
      }
    }
  }
  if (errors.length) throw new Error(errors.join('\n'))
  return registry
}

export async function scanProjects(root, registry, catalog = []) {
  const directories = await readdir(root, { withFileTypes: true })
  const names = directories.filter((item) => item.isDirectory() && !generated.has(item.name.toLowerCase())).map((item) => item.name).sort()
  const projects = []
  for (const name of names) {
    const recorded = registry.entries.find((entry) => entry.source === name)
    const slug = recorded?.slug ?? projectSlug(name)
    const conflicts = !slug || names.some((other) => other !== name && projectSlug(other) === slug) ||
      registry.entries.some((entry) => entry.source !== name && entry.slug === slug)
    const existing = catalog.find((entry) => entry.slug === slug)
    try {
      const current = await snapshot(join(root, name))
      const status = conflicts ? 'conflict' : current.incomplete ? 'incomplete' :
        recorded?.fingerprint !== current.fingerprint ? recorded ? 'updated' : existing ? 'unlinked' : 'new' :
          recorded.review
      projects.push({ source: name, slug, status, ...current, published: existing?.published ?? false })
    } catch (error) {
      if (!['ENOENT', 'EACCES', 'EBUSY', 'EPERM'].includes(error.code)) throw error
      projects.push({ source: name, slug, status: 'incomplete', files: [], sensitive: 0 })
    }
  }
  for (const entry of registry.entries.filter(({ source }) => !names.includes(source))) {
    projects.push({ source: entry.source, slug: entry.slug, status: 'source-missing', published: catalog.some((item) => item.slug === entry.slug && item.published) })
  }
  return projects
}
