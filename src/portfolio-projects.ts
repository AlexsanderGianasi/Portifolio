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
type CaseStudy = {
  context: Localized
  problem: Localized
  solution: Localized
  contribution?: Localized
  design?: Localized
  technical?: Localized
  learning?: Localized
}
export type Project = {
  id: string
  slug: string
  title: string
  description: Localized
  image: ProjectImage
  category: Localized
  technologies: readonly string[]
  features?: Record<Locale, readonly string[]>
  caseStudy?: CaseStudy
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
    description: local('Site institucional que apresenta produtos e serviços de uma empresa de soluções magnéticas industriais e facilita o contato comercial.', 'Company website that showcases industrial magnetic products and services and helps buyers get in touch.'),
    image: { src: './assets/img/hs.webp', width: 1440, height: 816, alt: local('Página inicial da HS Imãs com uma placa magnética industrial em destaque', 'HS Imãs homepage showcasing an industrial magnetic plate') },
    gallery: [{ src: './images/projects/hs-mobile.webp', width: 420, height: 800, alt: local('Site da HS Imãs na versão mobile', 'HS Imãs website on mobile') }],
    category: local('Site institucional', 'Company website'),
    technologies: ['HTML', 'CSS', 'JavaScript'],
    features: { pt: ['Layout responsivo', 'Vitrine de produtos e serviços', 'Canais de contato integrados'], en: ['Responsive layout', 'Product and service showcase', 'Integrated contact channels'] },
    caseStudy: {
      context: local('Site institucional de uma empresa de soluções magnéticas industriais.', 'Company site for an industrial magnetic solutions business.'),
      problem: local('Apresentar produtos e serviços especializados e facilitar o contato comercial.', 'Present specialized products and services and make commercial inquiries easier.'),
      solution: local('A navegação organiza a vitrine de produtos, os serviços e os canais de contato em um site responsivo.', 'The navigation organizes the product showcase, services, and contact channels in a responsive website.'),
      contribution: local('Desenvolvimento da interface responsiva e organização da vitrine de produtos e dos caminhos de contato.', 'Built the responsive interface and organized the product showcase and contact paths.'),
      design: local('A abertura destaca uma aplicação do produto. A navegação separa a vitrine, os serviços e o contato para atender a visitantes com objetivos diferentes.', 'The opening shows a product application. Navigation separates products, services, and contact for visitors with different goals.'),
      technical: local('HTML, CSS e JavaScript estruturam a apresentação institucional e adaptam a interface a telas menores.', 'HTML, CSS, and JavaScript structure the company website and adapt its interface to smaller screens.'),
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
    description: local('Vitrine digital de uma padaria artesanal com cardápio, galeria, ofertas e um fluxo demonstrativo de pedido.', 'Artisan bakery showcase with a menu, gallery, offers, and a demo order flow.'),
    image: { src: './assets/img/bella-massa-site.webp', width: 960, height: 600, alt: local('Página inicial da Bella Massa com pães artesanais em destaque', 'Bella Massa homepage featuring artisan breads') },
    gallery: [{ src: './images/projects/bella-mobile.webp', width: 420, height: 800, alt: local('Bella Massa na versão mobile', 'Bella Massa on mobile') }],
    category: local('Padaria artesanal', 'Artisan bakery'),
    technologies: ['React', 'TypeScript', 'CSS'],
    features: { pt: ['Cardápio e promoções', 'Galeria de produtos', 'Formulário demonstrativo'], en: ['Menu and promotions', 'Product gallery', 'Demo form'] },
    caseStudy: {
      context: local('Projeto pessoal de uma padaria artesanal.', 'Personal project for an artisan bakery.'),
      problem: local('Apresentar o cardápio e organizar o caminho até o pedido.', 'Present the menu and organize the journey toward a request.'),
      solution: local('Vitrine responsiva com fotos, ofertas e um fluxo demonstrativo de solicitação.', 'A responsive showcase with photos, offers, and a sample inquiry flow.'),
      contribution: local('Desenvolvimento da vitrine, dos componentes de cardápio e galeria e do formulário demonstrativo.', 'Built the storefront, menu and gallery components, and demo form.'),
      design: local('Fotografia e nomes dos produtos ajudam a navegar pelo cardápio antes de chegar ao formulário de pedido.', 'Photography and product names help visitors browse the menu before reaching the order form.'),
      technical: local('React e TypeScript organizam os dados da vitrine e o estado do formulário. O pedido é simulado na interface.', 'React and TypeScript organize the storefront data and form state. Orders are simulated in the interface.'),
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
    description: local('Demonstração para clínicas odontológicas com apresentação de tratamentos, perguntas frequentes e fluxo simulado de agendamento.', 'A demo for dental clinics with treatments, frequently asked questions, and a simulated booking flow.'),
    image: { src: './assets/img/odontoflow-site.webp', width: 960, height: 600, alt: local('Página inicial da OdontoFlow com botão de agendamento e foto do consultório', 'OdontoFlow homepage with a booking button and a photo of the treatment room') },
    gallery: [{ src: './images/projects/odonto-mobile.webp', width: 420, height: 800, alt: local('Demonstração OdontoFlow na versão mobile', 'OdontoFlow demo on mobile') }],
    category: local('Clínica odontológica', 'Dental clinic'),
    technologies: ['React', 'TypeScript', 'CSS'],
    features: { pt: ['Tratamentos e perguntas frequentes', 'Simulação de agendamento'], en: ['Treatments and frequently asked questions', 'Simulated booking'] },
    caseStudy: {
      context: local('Demonstração comercial para uma clínica odontológica.', 'Commercial demo for a dental clinic.'),
      problem: local('Responder dúvidas antes da consulta e deixar o fluxo de agendamento fácil de encontrar.', 'Answer questions before a visit and make the booking flow easy to find.'),
      solution: local('Uma página reúne tratamentos, perguntas e um agendamento simulado para experimentar a jornada.', 'One page brings together treatments, questions, and simulated booking so visitors can try the journey.'),
      contribution: local('Desenvolvimento da demonstração, da página da clínica e da interface de seleção de dia e horário.', 'Built the demo, the clinic page, and the date and time selection interface.'),
      design: local('Os tratamentos, as dúvidas e o agendamento aparecem em momentos distintos da jornada. A pessoa pode abrir o formulário a partir de um tratamento de interesse.', 'Treatments, questions, and booking appear at different points in the journey. Visitors can open the form from a treatment they are interested in.'),
      technical: local('O formulário usa um diálogo nativo, com gerenciamento de foco e estado local para o horário e a confirmação demonstrativa.', 'The form uses a native dialog with focus management and local state for the booking time and demo confirmation.'),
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
