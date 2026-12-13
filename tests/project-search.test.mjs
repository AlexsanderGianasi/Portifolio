import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeProjectSearch } from '../src/project-search.ts'

test('AUD-FUN-001 · normaliza caixa, diacríticos e composições Unicode', () => {
  for (const term of ['HS Imãs', 'HS Imas', 'hs imas', 'HS IMAS', 'HS Ima\u0303s']) {
    assert.equal(normalizeProjectSearch(term), 'hs imas')
  }
})

test('AUD-FUN-001 · compacta espaços e preserva a pontuação da tecnologia', () => {
  assert.equal(normalizeProjectSearch('  HS\t \n IMÃS   '), 'hs imas')
  assert.equal(normalizeProjectSearch('  Next.js / TypeScript  '), 'next.js / typescript')
  assert.equal(normalizeProjectSearch('   '), '')
})
