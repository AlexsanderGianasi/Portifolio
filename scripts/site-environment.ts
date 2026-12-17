import { loadEnv } from 'vite'
import process from 'node:process'

export function buildEnvironment(env = process.env, email = env) {
  const mode = env.PORTFOLIO_BUILD || 'local'
  if (!['local', 'test', 'staging', 'release'].includes(mode)) {
    throw new Error('PORTFOLIO_BUILD: use local, test, staging ou release.')
  }

  const rawSite = env.SITE_URL?.trim()
  let site: URL | null = null
  if (rawSite) {
    try { site = new URL(rawSite) } catch { throw new Error('SITE_URL inválida.') }
  }
  if (site) {
    const hostname = site.hostname
    if (site.protocol !== 'https:' || site.username || site.password || site.port ||
      /[?#%\\]/.test(rawSite ?? '') || !/^[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(hostname) ||
      /^\d+(?:\.\d+)+$/.test(hostname) || !/^\/(?:[\w-]+\/)*[\w-]*$/.test(site.pathname)) {
      throw new Error('SITE_URL deve ser HTTPS, com domínio e prefixo opcional sem credenciais, porta, query ou fragmento.')
    }
    if (mode === 'release' && /(?:^|\.)(?:invalid|test|localhost|local|example|example\.(?:com|net|org))$/i.test(hostname)) {
      throw new Error('SITE_URL de release exige um domínio público definitivo.')
    }
    if (mode === 'local') throw new Error('Use PORTFOLIO_BUILD=staging ou release para configurar SITE_URL.')
    if (!site.pathname.endsWith('/')) site.pathname += '/'
  } else if (mode === 'release' || mode === 'staging') {
    throw new Error('SITE_URL é obrigatório para staging e release.')
  }

  const serviceId = email.VITE_EMAILJS_SERVICE_ID?.trim()
  const templateId = email.VITE_EMAILJS_TEMPLATE_ID?.trim()
  const publicKey = email.VITE_EMAILJS_PUBLIC_KEY?.trim()
  const fields = [serviceId, templateId, publicKey]
  const off = env.PORTFOLIO_CONTACT === 'off'
  if (env.PORTFOLIO_CONTACT && !off) throw new Error('PORTFOLIO_CONTACT aceita apenas off.')
  if (mode === 'test' || mode === 'staging') {
    return { mode, site, email: mode === 'test' && !off
      ? { serviceId: 'service_fixture', templateId: 'template_fixture', publicKey: 'fixture_public_key' }
      : null }
  }
  const configured = serviceId && templateId && publicKey && fields.every(value => value && /^[a-z\d_-]+$/i.test(value))
  if (!off && !configured && (fields.some(Boolean) || mode === 'release')) {
    throw new Error('Configure o conjunto público do EmailJS ou use PORTFOLIO_CONTACT=off.')
  }
  return { mode, site, email: configured && !off ? { serviceId, templateId, publicKey } : null }
}

export function readBuildEnvironment() {
  return buildEnvironment(process.env, loadEnv('production', process.cwd(), 'VITE_EMAILJS_'))
}
