import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { createServer } from 'vite'
import { snapshot } from '../scripts/project-import.mjs'

const exec = promisify(execFile)
const original = fileURLToPath(new URL('../', import.meta.url))
const fixture = {
  id: 'novo-projeto', slug: 'novo-projeto', title: 'Projeto de Teste',
  description: { pt: 'Uma interface de teste.', en: 'A test interface.' },
  fullDescription: { pt: 'Uma aplicação local para este teste.', en: 'A local app for this test.' },
  category: { pt: 'Ferramenta', en: 'Tool' },
  status: 'personal', kind: 'personal', stage: 'mvp', group: ['web'], technologies: ['TypeScript'],
  technical: [{ title: { pt: 'Estrutura da interface', en: 'Interface structure' }, text: { pt: 'Componentes locais.', en: 'Local components.' } }],
}

test('rascunho revisável, registro idempotente e build público sem dados privados', { timeout: 60_000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-publish-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  for (const file of ['src', 'assets', 'projects/padaria', 'projects/odontoflow', 'public', 'scripts', 'vite.config.ts', 'package.json',
    'index.html', 'en.html', 'servicos.html', 'services.html']) await cp(join(original, file), join(root, file), { recursive: true })
  await symlink(join(original, 'node_modules'), join(root, 'node_modules'), 'junction')
  const source = join(root, 'uploads', 'NovoProjeto')
  await mkdir(source, { recursive: true })
  await writeFile(join(source, 'README.md'), 'Diz que há uma integração futura.')
  await writeFile(join(source, 'main.ts'), 'export const demo = "local" // UPLOAD_PRIVATE_CANARY')
  await writeFile(join(source, '.env'), 'SECRET=UPLOAD_PRIVATE_CANARY')
  const before = await snapshot(source)
  await mkdir(join(root, 'docs', 'project-imports'), { recursive: true })
  await writeFile(join(root, 'docs', 'project-imports', 'novo-projeto.md'), 'PRIVATE_REPORT_CANARY\nIntegração planejada, ausente no código.')

  const draftPath = join(root, 'src', 'project-drafts.ts')
  const draft = { ...fixture, title: 'PRIVATE_DRAFT_CANARY', published: false }
  await writeFile(draftPath, `export const projectDrafts = [${JSON.stringify(draft)}]`)
  const command = (...args) => exec(process.execPath, args, { cwd: root })
  const args = ['scripts/projects.mjs', 'record', 'NovoProjeto', 'novo-projeto', before.fingerprint,
    'pending-review', 'docs/project-imports/novo-projeto.md']
  await command(...args)
  assert.match((await command(...args)).stdout, /já atualizado/)
  const registry = JSON.parse(await readFile(join(root, 'docs', 'project-imports.json'), 'utf8'))
  assert.equal(registry.entries.length, 1)
  assert.equal(registry.entries[0].history.length, 0)

  const server = await createServer({ root, mode: 'review', logLevel: 'silent', server: { host: '127.0.0.1', port: 0 } })
  try {
    await server.listen()
    const address = server.httpServer.address()
    const base = `http://127.0.0.1:${address.port}`
    const review = await fetch(base + '/projetos/novo-projeto/tecnica/')
    assert.equal(review.status, 200)
    assert.match(review.headers.get('x-robots-tag'), /noindex/)
    for (const path of ['/uploads/NovoProjeto/main.ts?raw', '/uploads/NovoProjeto/.env', '/docs/project-imports/novo-projeto.md']) {
      assert.equal((await fetch(base + path)).status, 404)
    }
  } finally { await server.close() }

  const published = { ...fixture, slug: 'projeto-publicado', id: 'projeto-publicado', published: true }
  const catalogPath = join(root, 'src', 'portfolio-projects.ts')
  const catalog = await readFile(catalogPath, 'utf8')
  await writeFile(catalogPath, catalog.replace('export const publishedEntries: readonly Project[] = [',
    `export const publishedEntries: readonly Project[] = [\n${JSON.stringify(published)},`))
  const vite = 'node_modules/vite/bin/vite.js'
  await command(vite, 'build')
  await command(vite, 'build', '--ssr', 'src/prerender.tsx', '--outDir', '.prerender')
  await command('scripts/render.mjs')
  const dist = join(root, 'dist')
  const html = await readFile(join(dist, 'projetos', 'projeto-publicado', 'index.html'), 'utf8')
  assert.match(html, /Demonstração indisponível/)
  assert.match(html, /Imagem ainda indisponível/)
  assert.match(await readFile(join(dist, 'projetos', 'projeto-publicado', 'tecnica', 'index.html'), 'utf8'), /Estrutura da interface/)
  assert.match(await readFile(join(dist, 'projetos', 'index.html'), 'utf8'), /Projeto de Teste/)
  assert.doesNotMatch(await readFile(join(dist, 'index.html'), 'utf8'), /Projeto de Teste/)
  const files = await readdir(dist, { recursive: true })
  assert(!files.some((name) => /uploads|novo-projeto|project-imports|\.env/i.test(name)))
  for (const path of files.filter((name) => /\.(?:js|html)$/.test(name))) {
    assert.doesNotMatch(await readFile(join(dist, path), 'utf8'), /(?:UPLOAD_PRIVATE|PRIVATE_DRAFT|PRIVATE_REPORT)_CANARY/)
  }
  assert.deepEqual(await snapshot(source), before)
})
