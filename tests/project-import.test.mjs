import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { readRegistry, scanProjects, snapshot } from '../scripts/project-import.mjs'

async function fixture(t, name) {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-import-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const project = join(root, name)
  await mkdir(project)
  return { root, project }
}

test('detecta pasta sem README, imagem ou demo e não executa a origem', async (t) => {
  const { root, project } = await fixture(t, 'NovoProjeto')
  await writeFile(join(project, 'package.json'), '{"scripts":{"build":"node should-never-run.js"}}')
  await writeFile(join(project, 'should-never-run.js'), 'throw new Error("Este arquivo é apenas material de leitura")')
  const before = await snapshot(project)
  const [found] = await scanProjects(root, { entries: [] })
  assert.equal(found.status, 'new')
  assert.equal(found.slug, 'novo-projeto')
  assert.deepEqual(found.files, ['package.json', 'should-never-run.js'])
  assert.equal(found.fingerprint, before.fingerprint)
  assert.deepEqual(await snapshot(project), before)
})

test('distingue cópia incompleta, colisão, material sensível e conteúdo gerado', async (t) => {
  const { root, project } = await fixture(t, 'OutroProjeto')
  assert.equal((await scanProjects(root, { entries: [] }))[0].status, 'incomplete')
  await writeFile(join(project, 'main.ts.part'), 'arquivo sendo copiado')
  await writeFile(join(project, '.env'), 'FAKE_SECRET=fixture')
  await writeFile(join(project, 'README.md'), 'Documentação')
  assert.equal((await scanProjects(root, { entries: [] }))[0].status, 'incomplete')
  await rename(join(project, 'main.ts.part'), join(project, 'main.ts'))
  const before = await snapshot(project)
  assert.equal(before.sensitive, 1)
  assert(!before.files.includes('.env'))
  await mkdir(join(project, 'dist'))
  await writeFile(join(project, 'dist/index.js'), 'arquivo gerado')
  assert.equal((await snapshot(project)).fingerprint, before.fingerprint)
  await mkdir(join(root, 'outro projeto'))
  await writeFile(join(root, 'outro projeto', 'main.ts'), '')
  assert((await scanProjects(root, { entries: [] })).every(({ status }) => status === 'conflict'))
  assert.equal(await readFile(join(project, '.env'), 'utf8'), 'FAKE_SECRET=fixture')
})

test('inventaria documentação extensa e divergente e distingue revisão repetida de atualização', async (t) => {
  const { root, project } = await fixture(t, 'Painel')
  await mkdir(join(project, 'docs'))
  await writeFile(join(project, 'docs', 'ROADMAP.md'), '# Planejado\n' + 'Integração futura.\n'.repeat(1000))
  await writeFile(join(project, 'README.md'), 'Diz que a integração foi concluída.')
  await writeFile(join(project, 'main.ts'), 'export const feature = "local"')
  const [found] = await scanProjects(root, { entries: [] })
  assert.deepEqual(found.files, ['docs/ROADMAP.md', 'main.ts', 'README.md'])
  const entries = [{ source: 'Painel', slug: 'painel', fingerprint: found.fingerprint, review: 'ready' }]
  const catalog = [{ slug: 'painel', published: true }]
  assert.equal((await scanProjects(root, { entries }, catalog))[0].status, 'ready')
  assert.equal((await scanProjects(root, { entries }, catalog))[0].status, 'ready')
  await writeFile(join(project, 'main.ts'), 'export const feature = "updated"')
  assert.equal((await scanProjects(root, { entries }, catalog))[0].status, 'updated')
  await rename(project, join(root, 'Painel antigo'))
  const rows = await scanProjects(root, { entries }, catalog)
  assert.equal(rows.find(({ source }) => source === 'Painel').status, 'source-missing')
  assert.equal(rows.find(({ source }) => source === 'Painel').published, true)
})

test('identifica estrutura e tipos no registro sem aceitar entradas parciais', async (t) => {
  const { root } = await fixture(t, 'Painel')
  const path = join(root, 'project-imports.json')
  const valid = { source: 'Painel', slug: 'painel', fingerprint: 'a'.repeat(64), review: 'ready', report: 'docs/project-imports/painel.md' }
  const rejected = [
    [{ version: 1, entries: [valid, null] }, /entries\[1\].*objeto.*recebido null/],
    [{ version: 1, entries: [valid, undefined] }, /entries\[1\].*recebido null/],
    [{ version: 1, entries: [[], false] }, /entries\[0\].*recebido array[\s\S]*entries\[1\].*recebido boolean/],
    [{ version: 1, entries: [{ ...valid, source: 3, report: undefined }] }, /entries\[0\]\.source.*recebido number[\s\S]*entries\[0\]\.report.*recebido undefined/],
    [{ version: 1, entries: {} }, /entries: esperado array.*recebido object/],
    [null, /raiz: esperado objeto JSON.*recebido null/],
  ]
  for (const [document, diagnostic] of rejected) {
    await writeFile(path, JSON.stringify(document))
    await assert.rejects(readRegistry(path), error => diagnostic.test(error.message) && error.message.includes('pnpm projects:validate'))
  }
  const registry = { version: 1, entries: [valid] }
  await writeFile(path, JSON.stringify(registry))
  assert.deepEqual(await readRegistry(path), registry)
})
