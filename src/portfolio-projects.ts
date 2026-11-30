import { local } from './commercial'
import type { Locale } from './content'
import { demoImage, demoSites } from './demos/data'

export const projectCategories = {
  all: local('Todos', 'All'),
  landing: local('Landing Pages', 'Landing Pages'),
  institutional: local('Sites Institucionais', 'Company Websites'),
  ecommerce: local('E-commerce', 'E-commerce'),
  systems: local('Sistemas Web', 'Web Systems'),
  automation: local('Automações', 'Automation'),
}
export type ProjectCategory = keyof typeof projectCategories

const projectStatus = {
  real: local('Projeto real', 'Client project'),
  personal: local('Projeto pessoal', 'Personal project'),
  demo: local('Demonstração comercial', 'Commercial demo'),
  development: local('Em desenvolvimento', 'In development'),
}
export { projectStatus }

type Localized = Record<Locale, string>
type ProjectImage = { src: string; width: number; height: number; alt: Localized }
export type Project = {
  id: string
  title: string
  description: Localized
  image: ProjectImage
  categories: readonly Exclude<ProjectCategory, 'all'>[]
  technologies: readonly string[]
  features?: Record<Locale, readonly string[]>
  status: keyof typeof projectStatus
  demoUrl: string
  repositoryUrl?: string
  bilingual?: boolean
}

export const projects: readonly Project[] = [
  {
    id: 'hs-imas',
    title: 'HS Imãs',
    description: local('Site institucional para uma empresa de soluções magnéticas industriais, com produtos, serviços e canais de contato.', 'Company website for an industrial magnetic solutions business, with products, services, and contact channels.'),
    image: { src: './assets/img/hs.webp', width: 1440, height: 816, alt: local('Página inicial da HS Imãs com uma placa magnética industrial em destaque', 'HS Imãs homepage showcasing an industrial magnetic plate') },
    categories: ['institutional'],
    technologies: ['HTML', 'CSS', 'JavaScript'],
    features: { pt: ['Layout responsivo', 'Vitrine de produtos e serviços', 'Canais de contato integrados'], en: ['Responsive layout', 'Product and service showcase', 'Integrated contact channels'] },
    status: 'real',
    demoUrl: 'https://www.hsimas.com/',
    repositoryUrl: 'https://github.com/AlexsanderGianasi/HsImas--Concluido-?tab=readme-ov-file',
  },
  {
    id: 'bella-massa',
    title: 'Bella Massa',
    description: local('Vitrine de uma padaria artesanal com cardápio, promoções, galeria e formulário demonstrativo.', 'Artisan bakery showcase with a menu, promotions, gallery, and a demo form.'),
    image: { src: './assets/img/bella-massa.webp', width: 506, height: 506, alt: local('Pães artesanais da Bella Massa', 'Artisan breads from Bella Massa') },
    categories: ['institutional'],
    technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    status: 'personal',
    demoUrl: './projects/padaria/',
    repositoryUrl: 'https://github.com/AlexsanderGianasi/Projeto-Padaria',
  },
  ...demoSites.map((site): Project => ({
    id: site.slug,
    title: site.name,
    description: site.intro,
    image: { src: demoImage(site.slug, 0, './'), width: 380, height: 252, alt: site.imageAlt },
    categories: [site.category],
    technologies: ['React', 'TypeScript', 'CSS'],
    status: 'demo',
    demoUrl: `./projects/${site.slug}/`,
    bilingual: true,
  })),
  {
    id: 'smart-agenda',
    title: 'Smart Agenda',
    description: local('Demonstração de agendamento com área do cliente, calendário e painel administrativo local.', 'Booking demo with a customer flow, calendar, and local admin dashboard.'),
    image: { src: './demo-media/smart-agenda.webp', width: 760, height: 506, alt: local('Painel da Smart Agenda com calendário e indicadores', 'Smart Agenda dashboard with calendar and indicators') },
    categories: ['systems', 'automation'],
    technologies: ['React', 'TypeScript', 'localStorage'],
    status: 'demo',
    demoUrl: './projects/smart-agenda/',
    bilingual: true,
  },
]
