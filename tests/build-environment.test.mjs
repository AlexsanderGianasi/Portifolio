import assert from 'node:assert/strict'
import test from 'node:test'
import { buildEnvironment } from '../scripts/site-environment.ts'

test('produção exige domínio HTTPS público e uma decisão explícita sobre o formulário', () => {
  assert.throws(() => buildEnvironment({ PORTFOLIO_BUILD: 'release' }), /SITE_URL/)
  for (const SITE_URL of ['http://portfolio.example.org', 'https://localhost/', 'https://portfolio.example.invalid/',
    'https://user@site.company.org/', 'https://site.company.org/?next=1', 'https://site.company.org/#test',
    'https://site.company.org:8443/', 'https://site.company.org/%2e%2e/', 'https://site.company.org/a%2Fb']) {
    assert.throws(() => buildEnvironment({ PORTFOLIO_BUILD: 'release', SITE_URL }), /SITE_URL/)
  }
  const config = { PORTFOLIO_BUILD: 'release', SITE_URL: 'https://site.company.org/prefix' }
  assert.throws(() => buildEnvironment(config), /EmailJS/)
  const built = buildEnvironment({ ...config, PORTFOLIO_CONTACT: 'off' })
  assert.equal(built.site.href, 'https://site.company.org/prefix/')
  assert.equal(built.email, null)
})

test('staging usa a URL isolada e testes usam somente IDs sintéticos', () => {
  const service = { VITE_EMAILJS_SERVICE_ID: 'service_public', VITE_EMAILJS_TEMPLATE_ID: 'template_public', VITE_EMAILJS_PUBLIC_KEY: 'public_key' }
  const staging = {
    PORTFOLIO_BUILD: 'staging', SITE_URL: 'https://portfolio.example.invalid/sandbox',
  }
  assert.equal(buildEnvironment(staging, service).email, null)
  const fixture = buildEnvironment({ PORTFOLIO_BUILD: 'test' }, service)
  assert.equal(fixture.email.publicKey, 'fixture_public_key')
  assert.equal(buildEnvironment({}).email, null)
  assert.throws(() => buildEnvironment({ VITE_EMAILJS_SERVICE_ID: 'partial' }), /EmailJS/)
  assert.throws(() => buildEnvironment({ PORTFOLIO_BUILD: 'typo' }), /PORTFOLIO_BUILD/)
  assert.deepEqual(buildEnvironment(service).email, {
    serviceId: 'service_public', templateId: 'template_public', publicKey: 'public_key',
  })
})
