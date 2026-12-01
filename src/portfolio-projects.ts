import { local } from './commercial.ts'
import type { Locale } from './content'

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
  slug: string
  title: string
  description: Localized
  image: ProjectImage
  category: Localized
  technologies: readonly string[]
  features?: Record<Locale, readonly string[]>
  caseStudy?: { context: Localized; problem: Localized; solution: Localized; learning?: Localized }
  gallery?: readonly ProjectImage[]
  status: keyof typeof projectStatus
  group: readonly ProjectGroup[]
  featuredOrder?: number
  published: boolean
  createdAt: string
  demoUrl: string
  repositoryUrl?: string
}

export type ProjectGroup = 'web' | 'fullstack' | 'automation'
export const projectGroups = {
  web: local('Web', 'Web'),
  fullstack: local('Full Stack', 'Full Stack'),
  automation: local('IA & Automação', 'AI & Automation'),
}

const entries: readonly Project[] = [
  {
    id: 'hs-imas',
    slug: 'hs-imas',
    title: 'HS Imãs',
    description: local('Site institucional para uma empresa de soluções magnéticas industriais, com produtos, serviços e canais de contato.', 'Company website for an industrial magnetic solutions business, with products, services, and contact channels.'),
    image: { src: './assets/img/hs.webp', width: 1440, height: 816, alt: local('Página inicial da HS Imãs com uma placa magnética industrial em destaque', 'HS Imãs homepage showcasing an industrial magnetic plate') },
    gallery: [{ src: './images/projects/hs-mobile.webp', width: 420, height: 800, alt: local('Site da HS Imãs na versão mobile', 'HS Imãs website on mobile') }],
    category: local('Site institucional', 'Company website'),
    technologies: ['HTML', 'CSS', 'JavaScript'],
    features: { pt: ['Layout responsivo', 'Vitrine de produtos e serviços', 'Canais de contato integrados'], en: ['Responsive layout', 'Product and service showcase', 'Integrated contact channels'] },
    caseStudy: {
      context: local('Site institucional de uma empresa de soluções magnéticas industriais.', 'Company site for an industrial magnetic solutions business.'),
      problem: local('Apresentar produtos e serviços especializados e facilitar o contato comercial.', 'Present specialized products and services and make commercial inquiries easier.'),
      solution: local('A navegação organiza a vitrine de produtos, os serviços e os canais de contato em um site responsivo.', 'The navigation organizes the product showcase, services, and contact channels in a responsive website.'),
    },
    status: 'real',
    group: ['web'], featuredOrder: 1, published: true, createdAt: '2026-04-14',
    demoUrl: 'https://www.hsimas.com/',
    repositoryUrl: 'https://github.com/AlexsanderGianasi/HsImas--Concluido-?tab=readme-ov-file',
  },
  {
    id: 'bella-massa',
    slug: 'bella-massa',
    title: 'Bella Massa',
    description: local('Vitrine de uma padaria artesanal com cardápio, promoções, galeria e formulário demonstrativo.', 'Artisan bakery showcase with a menu, promotions, gallery, and a demo form.'),
    image: { src: './assets/img/bella-massa-site.webp', width: 960, height: 600, alt: local('Página inicial da Bella Massa com pães artesanais em destaque', 'Bella Massa homepage featuring artisan breads') },
    gallery: [{ src: './images/projects/bella-mobile.webp', width: 420, height: 800, alt: local('Bella Massa na versão mobile', 'Bella Massa on mobile') }],
    category: local('Padaria artesanal', 'Artisan bakery'),
    technologies: ['React', 'TypeScript', 'CSS'],
    features: { pt: ['Cardápio e promoções', 'Galeria de produtos', 'Formulário demonstrativo'], en: ['Menu and promotions', 'Product gallery', 'Demo form'] },
    caseStudy: {
      context: local('Projeto pessoal de uma padaria artesanal.', 'Personal project for an artisan bakery.'),
      problem: local('Apresentar o cardápio e organizar o caminho até o pedido.', 'Present the menu and organize the journey toward a request.'),
      solution: local('Vitrine responsiva com fotos, ofertas e um fluxo demonstrativo de solicitação.', 'A responsive showcase with photos, offers, and a sample inquiry flow.'),
    },
    status: 'personal',
    group: ['web'], featuredOrder: 3, published: true, createdAt: '2026-11-30',
    demoUrl: './projects/padaria/',
    repositoryUrl: 'https://github.com/AlexsanderGianasi/Projeto-Padaria',
  },
  {
    id: 'odontoflow',
    slug: 'odontoflow',
    title: 'OdontoFlow',
    description: local('Site demonstrativo de uma clínica odontológica, com tratamentos, perguntas frequentes e agendamento simulado.', 'Dental clinic demo with treatments, frequently asked questions, and simulated booking.'),
    image: { src: './assets/img/odontoflow-site.webp', width: 960, height: 600, alt: local('Página inicial da OdontoFlow com botão de agendamento e foto do consultório', 'OdontoFlow homepage with a booking button and a photo of the treatment room') },
    gallery: [{ src: './images/projects/odonto-mobile.webp', width: 420, height: 800, alt: local('Demonstração OdontoFlow na versão mobile', 'OdontoFlow demo on mobile') }],
    category: local('Clínica odontológica', 'Dental clinic'),
    technologies: ['React', 'TypeScript', 'CSS'],
    features: { pt: ['Tratamentos e perguntas frequentes', 'Simulação de agendamento'], en: ['Treatments and frequently asked questions', 'Simulated booking'] },
    caseStudy: {
      context: local('Demonstração comercial para uma clínica odontológica.', 'Commercial demo for a dental clinic.'),
      problem: local('Responder dúvidas antes da consulta e deixar o fluxo de agendamento fácil de encontrar.', 'Answer questions before a visit and make the booking flow easy to find.'),
      solution: local('Uma página reúne tratamentos, perguntas e um agendamento simulado para experimentar a jornada.', 'One page brings together treatments, questions, and simulated booking so visitors can try the journey.'),
    },
    status: 'demo',
    group: ['web', 'automation'], featuredOrder: 2, published: true, createdAt: '2026-12-01',
    demoUrl: './projects/odontoflow/',
  },
]

export const projects = entries.filter(({ published }) => published)
export const featuredProjects = projects
  .filter(({ featuredOrder }) => featuredOrder != null)
  .sort((first, second) => (first.featuredOrder ?? 0) - (second.featuredOrder ?? 0))
  .slice(0, 3)
