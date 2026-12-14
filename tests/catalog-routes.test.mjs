import assert from 'node:assert/strict'
import test from 'node:test'
import { services } from '../src/commercial.ts'
import { projects } from '../src/portfolio-projects.ts'
import { routeScreenEntry } from '../src/route-screens.ts'
import { expandedRoutes, portfolioHref } from '../src/site-metadata.ts'

test('rotas de catálogo têm destinos únicos, base estática e as duas línguas', () => {
  const home = new URL('https://example.invalid/portfolio/')
  assert.equal(new Set(expandedRoutes.map(route => route.file)).size, expandedRoutes.length)
  for (const route of expandedRoutes) {
    assert.equal(portfolioHref(route.page, route.locale, route.slug), './' + route.path)
    assert.equal(new URL(route.base, new URL(route.path, home)).href, home.href)
  }
  for (const [page, entries] of [['project', projects], ['project-technical', projects], ['service', services]]) {
    for (const { slug } of entries) {
      const locales = expandedRoutes.filter(route => route.page === page && route.slug === slug).map(route => route.locale)
      assert.deepEqual(locales.sort(), ['en', 'pt'], page + '/' + slug)
    }
  }
})

test('as telas exclusivas usam seus próprios módulos e Habilidades compartilha a tela', () => {
  assert.equal(routeScreenEntry('home'), undefined)
  assert.equal(routeScreenEntry('journey'), 'src/journey.tsx')
  assert.equal(routeScreenEntry('skills'), 'src/skills-page.tsx')
  assert.equal(routeScreenEntry('skills-soft'), routeScreenEntry('skills'))
  assert.equal(routeScreenEntry('contact'), 'src/contact-page.tsx')
  assert.equal(routeScreenEntry('services'), 'src/services-store.tsx')
})

test('os campos bilíngues obrigatórios dos catálogos têm texto nos dois idiomas', () => {
  for (const project of projects) {
    for (const value of [project.description, project.fullDescription, project.category]) {
      for (const locale of ['pt', 'en']) assert.ok(value[locale].trim(), project.slug + '/' + locale)
    }
  }
  for (const service of services) {
    for (const value of [service.title, service.description, service.benefit]) {
      for (const locale of ['pt', 'en']) assert.ok(value[locale].trim(), service.slug + '/' + locale)
    }
  }
})
