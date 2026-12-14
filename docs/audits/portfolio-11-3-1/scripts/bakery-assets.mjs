/* global URL */
import { createHash } from 'node:crypto'
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { prepareBakery } from '../../../../scripts/prepare-bakery.mjs'
import { save } from './collect.mjs'

const fixture = pathToFileURL(await mkdtemp(join(tmpdir(), 'portfolio-1131-bakery-')) + sep)
const pngs = new URL('projects/padaria/images/', fixture)
const derivatives = new URL('images/projects/bella-massa/optimized/', fixture)
await mkdir(pngs, { recursive: true })
await cp('public/images/projects/bella-massa/optimized', derivatives, { recursive: true })
const entries = JSON.parse(await readFile('projects/padaria/optimized-images.json', 'utf8'))
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const imageEvidence = []
for (const { file, sha256 } of entries) {
  const source = await readFile('public/projects/padaria/images/' + file)
  const webp = file.replace(/\.png$/, '.webp')
  const derivative = await readFile(new URL(webp, derivatives))
  imageEvidence.push({ file, originalSha256: hash(source), originalMatches: hash(source) === sha256,
    derivativeSha256: hash(derivative), originalBytes: source.length, derivativeBytes: derivative.length })
  await writeFile(new URL(file, pngs), source)
}
const fallbackFile = entries.at(-1).file
await writeFile(new URL(fallbackFile, pngs), 'different bytes in isolated fixture')
const path = new URL('projects/padaria/index.html', fixture)
await writeFile(path, entries.map(({ file }) => '<img src="/projects/padaria/images/' + file + '">').join('\n'))
await prepareBakery(fixture, new URL('https://example.invalid/auditoria/'))
const html = await readFile(path, 'utf8')
const fallback = html.includes('/auditoria/projects/padaria/images/' + fallbackFile)
const mapped = entries.slice(0, -1).every(({ file }) =>
  html.includes('/auditoria/projects/padaria/images/' + file.replace(/\.png$/, '.webp')))
await save('bakery-assets.json', { imageEvidence, fallback, mapped, fixture: 'cópia temporária isolada, sem execução do export' })
if (!fallback || !mapped || imageEvidence.some(image => !image.originalMatches)) throw new Error('Unexpected bakery asset mapping')
