import type { Locale } from './content'

export const portfolioPages = {
  home: { pt: 'index.html', en: 'en.html' },
  services: { pt: 'servicos.html', en: 'services.html' },
} as const

export type PortfolioPage = keyof typeof portfolioPages

export function portfolioHref(page: PortfolioPage, locale: Locale) {
  return page === 'home' && locale === 'pt' ? './' : `./${portfolioPages[page][locale]}`
}

export const siteMetadata = {
  pt: {
    title: 'Alexsander Gianasi | Desenvolvimento Web e Automação',
    description: 'Portfólio de Alexsander Gianasi, desenvolvedor front-end. Conheça projetos e serviços de sites, landing pages, aplicações web e automação.',
    socialLocale: 'pt_BR',
    imageAlt: 'Retrato de Alexsander Gianasi',
  },
  en: {
    title: 'Alexsander Gianasi | Web Development & Automation',
    description: 'Portfolio of Alexsander Gianasi, a front-end developer. Explore projects and services for websites, landing pages, web apps and automation.',
    socialLocale: 'en_US',
    imageAlt: 'Portrait of Alexsander Gianasi',
  },
} as const

const serviceMetadata = {
  pt: {
    title: 'Serviços de desenvolvimento web | Alexsander Gianasi',
    description: 'Conheça os serviços, planos e etapas de desenvolvimento web, sites e automações de Alexsander Gianasi.',
  },
  en: {
    title: 'Web Development Services | Alexsander Gianasi',
    description: 'Explore Alexsander Gianasi’s web development services, plans, and process for building websites and automations.',
  },
} as const

export function getSiteMetadata(page: PortfolioPage, locale: Locale) {
  const metadata = siteMetadata[locale]
  return page === 'services' ? { ...metadata, ...serviceMetadata[locale] } : metadata
}

export function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
