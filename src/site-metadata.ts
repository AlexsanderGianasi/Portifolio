import type { Locale } from './content'
import { projectEntries, projects } from './portfolio-projects.ts'
import { services } from './commercial.ts'
import { journeyInfo } from './journey-content.ts'

export const portfolioPages = {
  home: { pt: 'index.html', en: 'en.html' },
  services: { pt: 'servicos.html', en: 'services.html' },
} as const

export type PortfolioPage = keyof typeof portfolioPages | 'about' | 'journey' | 'projects' | 'project' | 'project-technical' | 'service' | 'skills' | 'skills-soft' | 'contact' | 'not-found'

const sections = {
  pt: { about: 'sobre', journey: 'sobre/trajetoria', projects: 'projetos', services: 'servicos', skills: 'habilidades', contact: 'contato' },
  en: { about: 'en/about', journey: 'en/about/journey', projects: 'en/projects', services: 'en/services', skills: 'en/skills', contact: 'en/contact' },
}

export function portfolioHref(page: PortfolioPage, locale: Locale, slug?: string) {
  if (page === 'home') return locale === 'pt' ? './' : './en.html'
  if (page === 'not-found') return locale === 'pt' ? './404.html' : './en/404.html'
  if (page === 'skills-soft') return `./${sections[locale].skills}/soft-skills/`
  if (page === 'project-technical') return `./${sections[locale].projects}/${slug}/${locale === 'pt' ? 'tecnica' : 'technical'}/`
  if (page === 'project' || page === 'service') return `./${sections[locale][page === 'project' ? 'projects' : 'services']}/${slug}/`
  return `./${sections[locale][page]}/`
}

export const getExpandedRoutes = (review = false) => (['pt', 'en'] as const).flatMap((locale) => {
  const items: { page: PortfolioPage; slug?: string }[] = [
    { page: 'about' }, { page: 'journey' }, { page: 'projects' }, { page: 'services' }, { page: 'skills' }, { page: 'skills-soft' }, { page: 'contact' }, { page: 'not-found' },
    ...(review ? projectEntries : projects).flatMap(({ slug }) => [{ page: 'project' as const, slug }, { page: 'project-technical' as const, slug }]),
    ...services.map(({ slug }) => ({ page: 'service' as const, slug })),
  ]
  return items.map(({ page, slug }) => {
    const path = portfolioHref(page, locale, slug).slice(2)
    const base = '../'.repeat(path.split('/').length - 1) || './'
    return { page, slug, locale, path, base, file: path.endsWith('/') ? `${path}index.html` : path }
  })
})

export const expandedRoutes = getExpandedRoutes()

export const siteMetadata = {
  pt: {
    title: 'Alexsander Gianasi | Desenvolvimento Web e Automação',
    description: 'Portfólio de Alexsander Gianasi, desenvolvedor front-end. Conheça projetos e serviços de sites, landing pages, aplicações web e automação.',
    socialLocale: 'pt_BR',
    imageAlt: 'Cartão de Alexsander Gianasi, desenvolvedor front-end, com sua ilustração em roxo',
  },
  en: {
    title: 'Alexsander Gianasi | Web Development & Automation',
    description: 'Portfolio of Alexsander Gianasi, a front-end developer. Explore projects and services for websites, landing pages, web apps and automation.',
    socialLocale: 'en_US',
    imageAlt: 'Alexsander Gianasi, Front-end Developer, on a card with his purple illustration',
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

export function getSiteMetadata(page: PortfolioPage, locale: Locale, slug?: string, review = false) {
  const metadata = siteMetadata[locale]
  if (page === 'home') return metadata
  if (page === 'services') return { ...metadata, ...serviceMetadata[locale] }
  if (page === 'contact') return {
    ...metadata,
    title: locale === 'pt' ? 'Contato e orçamentos | Alexsander Gianasi' : 'Contact and Project Inquiries | Alexsander Gianasi',
    description: locale === 'pt'
      ? 'Fale com Alexsander Gianasi sobre projetos web, automações, orçamentos e oportunidades profissionais por formulário, WhatsApp ou e-mail.'
      : 'Contact Alexsander Gianasi about web projects, automation, quotes, and job opportunities by form, WhatsApp, or email.',
  }
  if (page === 'skills' || page === 'skills-soft') {
    const perspective = page === 'skills' ? 'Hard Skills' : 'Soft Skills'
    const description = page === 'skills'
      ? { pt: 'Veja como Alexsander Gianasi aplica JavaScript, TypeScript e React em seus projetos e quais tecnologias está aprofundando.',
        en: 'See how Alexsander Gianasi uses JavaScript, TypeScript, and React in projects and which technologies he is studying next.' }
      : { pt: 'Conheça exemplos de aprendizado, autonomia, persistência e resolução de problemas na trajetória de Alexsander Gianasi.',
        en: 'Explore examples of learning, initiative, persistence, and problem-solving from Alexsander Gianasi’s background.' }
    return { ...metadata, title: `${perspective} | Alexsander Gianasi`, description: description[locale] }
  }
  if (page === 'journey') return {
    ...metadata,
    title: locale === 'pt' ? 'Minha trajetória | Alex Gianasi — Desenvolvedor Front-End' : 'My Journey | Alex Gianasi — Front-End Developer',
    description: locale === 'pt'
      ? 'Conheça minha jornada na tecnologia, da curiosidade pelos computadores aos projetos reais, à Engenharia de Software e aos meus objetivos profissionais.'
      : 'Explore my journey in technology, from curiosity about computers to client projects, Software Engineering, and my professional goals.',
    image: journeyInfo.image,
    imageAlt: journeyInfo.image.alt[locale],
  }
  if (page === 'project' || page === 'project-technical') {
    const project = (review ? projectEntries : projects).find((item) => item.slug === slug)
    if (!project) return metadata
    const technical = page === 'project-technical'
    const suffix = technical ? (locale === 'pt' ? 'Estudo técnico' : 'Technical case study') : (locale === 'pt' ? 'Projetos' : 'Projects')
    const description = technical ? project.caseStudy?.technical?.[locale] ?? project.technical?.[0]?.text?.[locale] ?? project.fullDescription[locale] : project.description[locale]
    return { ...metadata, title: `${project.title} | ${suffix} — Alex Gianasi`, description,
      image: project.image, imageAlt: project.image?.alt[locale] ?? metadata.imageAlt }
  }
  if (page === 'service') {
    const service = services.find((item) => item.slug === slug)
    return service ? { ...metadata, title: `${service.title[locale]} | Alex Gianasi`, description: service.description[locale] } : metadata
  }
  const labels = {
    about: { pt: 'Sobre mim', en: 'About me' },
    projects: { pt: 'Projetos', en: 'Projects' },
    'not-found': { pt: 'Página não encontrada', en: 'Page not found' },
  }
  const descriptions = {
    about: { pt: 'Conheça a formação em Engenharia de Software, a prática em projetos freelance e o foco front-end de Alexsander Gianasi.',
      en: 'Learn about Alexsander Gianasi’s Software Engineering studies, freelance projects, and front-end focus.' },
    projects: { pt: 'Explore a entrega comercial HS Imãs e as demonstrações Bella Massa e OdontoFlow, com estudos de caso e detalhes de implementação.',
      en: 'Explore the HS Imãs client project and the Bella Massa and OdontoFlow demos through case studies and implementation details.' },
    'not-found': { pt: 'Encontre atalhos para a Home e os projetos do portfólio de Alexsander Gianasi.',
      en: 'Find links back to the homepage and projects in Alexsander Gianasi’s portfolio.' },
  }
  return { ...metadata, title: `${labels[page][locale]} | Alex Gianasi`, description: descriptions[page][locale] }
}

export function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
