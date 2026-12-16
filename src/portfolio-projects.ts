import { local } from './commercial.ts'
import type { Locale } from './content'
import { projectDrafts } from './project-drafts.ts'

const projectStatus = {
  real: local('Projeto real', 'Client project'),
  personal: local('Projeto pessoal', 'Personal project'),
  demo: local('Demonstração comercial', 'Commercial demo'),
  development: local('Em desenvolvimento', 'In development'),
}
export { projectStatus }

export const projectKinds = {
  client: local('Projeto para cliente', 'Client project'),
  personal: local('Projeto pessoal', 'Personal project'),
  commercial: local('Demonstração comercial', 'Commercial demo'),
  academic: local('Projeto acadêmico', 'Academic project'),
  experimental: local('Projeto experimental', 'Experimental project'),
  internal: local('Ferramenta interna', 'Internal tool'),
  'open-source': local('Código aberto', 'Open source'),
  unspecified: local('Projeto de software', 'Software project'),
}

export const projectStages = {
  complete: local('Concluído', 'Complete'),
  development: local('Em desenvolvimento', 'In development'),
  mvp: local('MVP', 'MVP'),
  prototype: local('Protótipo', 'Prototype'),
  demo: local('Demonstração', 'Demo'),
  maintenance: local('Em manutenção', 'Under maintenance'),
  archived: local('Arquivado', 'Archived'),
  unspecified: local('Status em revisão', 'Status under review'),
}

type Localized = Record<Locale, string>
export type ProjectImage = { src: string; width: number; height: number; alt: Localized }
export type ProjectSection = { title: Localized; text?: Localized; items?: readonly Localized[]; ordered?: boolean }
type TechnologyGroup = { title: Localized; tools: readonly { name: string; usage: Localized; rationale?: Localized }[] }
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
  fullDescription: Localized
  image?: ProjectImage
  showcase?: {
    image?: ProjectImage
    summary?: Localized
    tint?: string
    position?: string
    glass?: { primary: string; secondary: string; highlight: string }
    interactiveMobile?: boolean
  }
  category: Localized
  technologies: readonly string[]
  features?: Record<Locale, readonly string[]>
  caseStudy?: CaseStudy
  gallery?: readonly ProjectImage[]
  status: keyof typeof projectStatus
  kind: keyof typeof projectKinds
  stage: keyof typeof projectStages
  commercial?: readonly ProjectSection[]
  technical?: readonly ProjectSection[]
  stack?: readonly TechnologyGroup[]
  architecture?: readonly Localized[]
  group: readonly ProjectGroup[]
  featuredOrder?: number
  published: boolean
  createdAt?: string
  updatedAt?: string
  demoUrl?: string
  publicUrl?: string
  repositoryUrl?: string
  documentationUrl?: string
  relatedServices?: readonly string[]
}

export type ProjectGroup = 'web' | 'fullstack' | 'automation'
export const projectGroups = {
  web: local('Web', 'Web'),
  fullstack: local('Full Stack', 'Full Stack'),
  automation: local('IA & Automação', 'AI & Automation'),
}

export const publishedEntries: readonly Project[] = [
  {
    id: 'hs-imas',
    slug: 'hs-imas',
    showcase: {
      tint: '#5585ff',
      interactiveMobile: true,
      glass: { primary: '#2563eb', secondary: '#4338ca', highlight: '#93c5fd' },
      position: '76% center',
      summary: local('Vitrine de soluções magnéticas industriais com canais de contato.', 'Industrial magnetic products and services with integrated contact channels.'),
    },
    title: 'HS Imãs',
    description: local('Site institucional que apresenta produtos e serviços de uma empresa de soluções magnéticas industriais e facilita o contato comercial.', 'Company website that showcases industrial magnetic products and services and helps buyers get in touch.'),
    fullDescription: local('Uma vitrine institucional para compradores que precisam conhecer aplicações magnéticas industriais e encontrar os canais de contato da empresa.', 'A company showcase for buyers looking to learn about industrial magnetic applications and find the company’s contact channels.'),
    kind: 'client', stage: 'complete',
    commercial: [{ title: local('Como funciona na prática', 'How it works'), ordered: true, items: [
      local('Consulte a vitrine de produtos.', 'Browse the product showcase.'), local('Conheça os serviços da empresa.', 'Explore the company’s services.'), local('Use um dos canais de contato para tirar dúvidas.', 'Use a contact channel to ask a question.'),
    ] }],
    relatedServices: ['sites-institucionais'],
    architecture: [local('Páginas institucionais em HTML', 'Company pages in HTML'), local('Apresentação responsiva em CSS', 'Responsive CSS layout'), local('Interações em JavaScript', 'JavaScript interactions')],
    stack: [{ title: local('Interface Web', 'Web interface'), tools: [
      { name: 'HTML', usage: local('Estrutura a apresentação de produtos e serviços.', 'Structures the product and service showcase.') },
      { name: 'CSS', usage: local('Define o layout e adapta a vitrine a telas menores.', 'Styles the layout and adapts the showcase to smaller screens.') },
      { name: 'JavaScript', usage: local('Controla interações de navegação na vitrine institucional.', 'Handles navigation interactions in the company website.') },
    ] }],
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
    showcase: {
      tint: '#efab64',
      interactiveMobile: true,
      glass: { primary: '#c47732', secondary: '#a16207', highlight: '#fcd6a5' },
      position: 'center top',
      summary: local('Vitrine de padaria artesanal com cardápio e pedidos simulados.', 'Artisan bakery showcase with a menu and simulated orders.'),
      image: { src: './images/projects/bella-mobile.webp', width: 420, height: 800, alt: local('Página da Bella Massa com apresentação da padaria e acesso ao cardápio', 'Bella Massa homepage introducing the bakery and linking to its menu') },
    },
    title: 'Bella Massa',
    description: local('Vitrine de uma padaria artesanal com produtos em destaque, promoções ilustrativas, galeria e formulário de contato simulado.', 'An artisan bakery showcase with featured products, sample promotions, a gallery, and a simulated contact form.'),
    fullDescription: local('Uma página apresenta a marca, reúne fotos e preços do cardápio e demonstra o caminho do visitante até o contato com a padaria.', 'A single page introduces the brand, brings menu photos and prices together, and demonstrates how visitors can contact the bakery.'),
    kind: 'personal', stage: 'demo',
    commercial: [{ title: local('Como funciona na prática', 'How it works'), ordered: true, items: [
      local('Consulte os produtos em destaque e seus preços de exemplo.', 'Browse featured products and their sample prices.'),
      local('Amplie as fotos na galeria.', 'Enlarge photos in the gallery.'),
      local('Experimente o formulário de contato simulado.', 'Try the simulated contact form.'),
    ] }],
    technical: [
      { title: local('Exportação estática', 'Static export'), text: local('O App Router organiza a página em seções. A configuração de exportação do Next.js define o caminho base dos recursos para servir a demonstração dentro do portfólio.', 'The App Router organizes the page into sections. Next.js export configuration sets the asset base path so the demo can be served inside the portfolio.') },
      { title: local('Estado da interface', 'Interface state'), text: local('Os produtos vêm de dados locais. O React controla o menu móvel, a imagem selecionada na galeria e os campos e estados de confirmação do formulário.', 'The products come from local data. React controls the mobile menu, the selected gallery image, and the form fields and confirmation states.') },
      { title: local('Escopo da demonstração', 'Demo scope'), text: local('O formulário confirma a simulação no navegador. A demonstração não envia dados, não processa pagamentos e não registra pedidos.', 'The form confirms the simulation in the browser. The demo does not send data, process payments, or register orders.') },
    ],
    relatedServices: ['landing-pages'],
    architecture: [local('Seções e dados locais', 'Sections and local data'), local('Exportação estática Next.js', 'Next.js static export'), local('Galeria e formulário no navegador', 'Browser gallery and form')],
    stack: [{ title: local('Front-end', 'Front end'), tools: [
      { name: 'Next.js', usage: local('Organiza a rota, o layout, as imagens e a exportação estática.', 'Organizes the route, layout, images, and static export.') },
      { name: 'React', usage: local('Compõe a vitrine e controla a galeria e o formulário.', 'Composes the storefront and controls the gallery and form.') },
      { name: 'TypeScript', usage: local('Tipa propriedades, referências e eventos da interface.', 'Types interface props, refs, and events.') },
      { name: 'Tailwind CSS', usage: local('Aplica a paleta, os espaçamentos e o layout responsivo.', 'Applies the palette, spacing, and responsive layout.') },
      { name: 'Framer Motion', usage: local('Anima as seções e aplica a preferência por movimento reduzido às transições.', 'Animates sections and applies the reduced-motion preference to transitions.') },
    ] }],
    image: { src: './images/projects/bella-massa/optimized/hero-bread.webp', width: 1024, height: 1024, alt: local('Pães artesanais na imagem de abertura da Bella Massa', 'Artisan breads in the Bella Massa hero image') },
    gallery: [{ src: './images/projects/bella-massa/optimized/gallery-1.webp', width: 1024, height: 1024, alt: local('Variedade de produtos na galeria da Bella Massa', 'An assortment of products from the Bella Massa gallery') }],
    category: local('Padaria artesanal', 'Artisan bakery'),
    technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    features: { pt: ['Cardápio com produtos em destaque e preços de exemplo', 'Galeria ampliável', 'Promoção e avaliações ilustrativas', 'Formulário de contato simulado'], en: ['Menu with featured products and sample prices', 'Expandable gallery', 'Sample promotion and reviews', 'Simulated contact form'] },
    caseStudy: {
      context: local('Projeto pessoal que demonstra uma vitrine para uma padaria artesanal.', 'A personal project demonstrating a storefront for an artisan bakery.'),
      problem: local('Dar visibilidade aos produtos de uma padaria artesanal e mostrar como um visitante chegaria ao contato.', 'Showcase an artisan bakery’s products and demonstrate how a visitor could get in touch.'),
      solution: local('Vitrine responsiva que reúne cardápio, promoção ilustrativa, galeria e formulário de contato simulado.', 'A responsive storefront with a menu, sample promotion, gallery, and simulated contact form.'),
      contribution: local('Organizei o cardápio, a galeria e o contato simulado em uma vitrine responsiva. O repositório reúne a implementação e as dependências utilizadas.', 'I organized the menu, gallery, and simulated contact flow into a responsive storefront. The repository contains the implementation and its dependencies.'),
      design: local('Fotografias de produtos e navegação por âncoras conectam cardápio, galeria e contato na mesma página.', 'Product photography and anchor links connect the menu, gallery, and contact section on one page.'),
      technical: local('O Next.js gera a saída estática e os componentes de cliente cuidam do menu móvel, da galeria e da confirmação simulada do contato.', 'Next.js generates the static export and client components handle the mobile menu, gallery, and simulated contact confirmation.'),
    },
    status: 'personal',
    group: ['web'], featuredOrder: 3, published: true, createdAt: '2026-11-30',
    demoUrl: './projects/padaria/',
    repositoryUrl: 'https://github.com/AlexsanderGianasi/Projeto-Padaria',
  },
  {
    id: 'odontoflow',
    slug: 'odontoflow',
    showcase: {
      tint: '#8bdcf8',
      interactiveMobile: true,
      glass: { primary: '#0891b2', secondary: '#0284c7', highlight: '#67e8f9' },
      position: '72% center',
      summary: local('Demonstração de um site para clínicas com agendamento simulado.', 'Clinic website demo with a simulated booking flow.'),
    },
    title: 'OdontoFlow',
    description: local('Demonstração para clínicas odontológicas com apresentação de tratamentos, perguntas frequentes e fluxo simulado de agendamento.', 'A demo for dental clinics with treatments, frequently asked questions, and a simulated booking flow.'),
    fullDescription: local('Uma demonstração para clínicas que querem organizar informações sobre seus tratamentos e mostrar ao paciente como seria o agendamento online.', 'A demo for clinics looking to organize treatment information and show patients how online booking could work.'),
    kind: 'commercial', stage: 'demo',
    commercial: [{ title: local('Como funciona na prática', 'How it works'), ordered: true, items: [
      local('Conheça os tratamentos e tire dúvidas comuns.', 'Explore treatments and find answers to common questions.'), local('Abra o formulário e escolha uma data e um horário.', 'Open the form and choose a date and time.'), local('Veja a confirmação da simulação na tela.', 'See the simulated confirmation on screen.'),
    ] }],
    technical: [
      { title: local('Configuração da clínica', 'Clinic configuration'), text: local('A configuração tipada reúne textos, tratamentos e horários de exemplo. O diálogo nativo controla a interação e devolve o foco ao fechar.', 'A typed configuration brings together copy, treatments, and sample time slots. The native dialog handles interaction and restores focus on close.') },
      { title: local('Escopo da demonstração', 'Demo scope'), text: local('A seleção e a confirmação ficam no navegador. Uma agenda com disponibilidade real, registro de reservas e avisos depende de integrações adicionais.', 'Selection and confirmation happen in the browser. Live availability, saved bookings, and notifications would require additional integrations.') },
    ],
    relatedServices: ['odontoflow'],
    architecture: [local('Configuração tipada da clínica', 'Typed clinic configuration'), local('Página e tratamentos em React', 'React page and treatments'), local('Diálogo de agendamento simulado', 'Simulated booking dialog')],
    stack: [{ title: local('Front-end', 'Front end'), tools: [
      { name: 'React', usage: local('Exibe os tratamentos e controla a escolha de data e horário e a confirmação simulada.', 'Renders the treatments and manages date and time selection and simulated confirmation.') },
      { name: 'TypeScript', usage: local('Tipa os dados da clínica e a seleção de horários.', 'Types clinic data and time selection.') },
      { name: 'CSS', usage: local('Adapta a interface da clínica e o diálogo a diferentes telas.', 'Adapts the clinic interface and dialog to different screens.') },
    ] }],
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

export const projectEntries = [...publishedEntries, ...projectDrafts]
export const projects = import.meta.env?.MODE === 'review' ? projectEntries : publishedEntries.filter(({ published }) => published)
export const featuredProjects = projects
  .filter(({ featuredOrder, published }) => published && featuredOrder != null)
  .sort((first, second) => (first.featuredOrder ?? 0) - (second.featuredOrder ?? 0))
  .slice(0, 3)
