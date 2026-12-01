import { local } from './commercial'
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
  title: string
  description: Localized
  image: ProjectImage
  category: Localized
  technologies: readonly string[]
  features?: Record<Locale, readonly string[]>
  status: keyof typeof projectStatus
  demoUrl: string
  repositoryUrl?: string
}

export const projects: readonly Project[] = [
  {
    id: 'hs-imas',
    title: 'HS Imãs',
    description: local('Site institucional para uma empresa de soluções magnéticas industriais, com produtos, serviços e canais de contato.', 'Company website for an industrial magnetic solutions business, with products, services, and contact channels.'),
    image: { src: './assets/img/hs.webp', width: 1440, height: 816, alt: local('Página inicial da HS Imãs com uma placa magnética industrial em destaque', 'HS Imãs homepage showcasing an industrial magnetic plate') },
    category: local('Site institucional', 'Company website'),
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
    image: { src: './assets/img/bella-massa-site.webp', width: 960, height: 600, alt: local('Página inicial da Bella Massa com pães artesanais em destaque', 'Bella Massa homepage featuring artisan breads') },
    category: local('Padaria artesanal', 'Artisan bakery'),
    technologies: ['React', 'TypeScript', 'CSS'],
    status: 'personal',
    demoUrl: './projects/padaria/',
    repositoryUrl: 'https://github.com/AlexsanderGianasi/Projeto-Padaria',
  },
  {
    id: 'odontoflow',
    title: 'OdontoFlow',
    description: local('Site demonstrativo de uma clínica odontológica, com tratamentos, perguntas frequentes e agendamento simulado.', 'Dental clinic demo with treatments, frequently asked questions, and simulated booking.'),
    image: { src: './assets/img/odontoflow-site.webp', width: 960, height: 600, alt: local('Página inicial da OdontoFlow com botão de agendamento e foto do consultório', 'OdontoFlow homepage with a booking button and a photo of the treatment room') },
    category: local('Clínica odontológica', 'Dental clinic'),
    technologies: ['React', 'TypeScript', 'CSS'],
    status: 'demo',
    demoUrl: './projects/odontoflow/',
  },
]
