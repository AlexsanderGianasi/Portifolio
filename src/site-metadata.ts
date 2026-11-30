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

export function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
