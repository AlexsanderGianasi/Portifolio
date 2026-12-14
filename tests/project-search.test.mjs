import assert from 'node:assert/strict'
import test from 'node:test'
import { emptyProjectFilters, normalizeProjectSearch, readProjectFilters } from '../src/project-search.ts'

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

test('restaura filtros gravados e completa chaves ausentes', () => {
  assert.deepEqual(readProjectFilters('{"search":"React","group":"web","sort":"oldest"}'), {
    ...emptyProjectFilters, search: 'React', group: 'web', sort: 'oldest',
  })
})

test('ignora armazenamento inválido sem perder os filtros válidos', () => {
  for (const value of ['{', 'null', '[]', '123']) assert.deepEqual(readProjectFilters(value), emptyProjectFilters)
  assert.deepEqual(readProjectFilters('{"search":8,"category":null,"technology":"React","sort":"obsolete","extra":"ignored"}'), {
    ...emptyProjectFilters, technology: 'React',
  })
})
