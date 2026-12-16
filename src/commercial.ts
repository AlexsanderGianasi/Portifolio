import { AppWindow, BookOpen, Bot, Building2, CalendarDays, CodeXml, LayoutTemplate, ShoppingBag, Workflow, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { links } from './content.ts'
import type { Locale } from './content'

export const local = (pt: string, en: string) => ({ pt, en })
const { format: currency } = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
export const brl = (value: number) => currency(value)
export const whatsapp = (message: string) => `${links.whatsapp}?text=${encodeURIComponent(message)}`

type Localized = Record<Locale, string>

type ServicePricing =
  | { price: number; monthly?: boolean; quoteOnly?: false }
  | { price?: never; monthly?: never; quoteOnly?: boolean }

export type Service = {
  slug: string
  category: keyof typeof serviceCategories
  icon: LucideIcon
  title: Localized
  description: Localized
  benefit: Localized
  deliverables?: readonly Localized[]
  audience?: Localized
} & ServicePricing

export const services: readonly Service[] = [
  { slug: 'landing-pages', category: 'websites' as const, icon: LayoutTemplate, title: local('Landing Pages', 'Landing Pages'), price: 597, description: local('Uma página para apresentar uma oferta e receber contatos.', 'A focused page to present an offer and receive inquiries.'), benefit: local('Guiar visitantes até o orçamento ou a inscrição.', 'Guide visitors to a quote or signup.'), deliverables: [local('Apresentação da oferta', 'Offer presentation'), local('Canal para receber contatos', 'An inquiry channel')] },
  { slug: 'sites-institucionais', category: 'websites' as const, icon: Building2, title: local('Sites Institucionais', 'Company Websites'), price: 997, description: local('Apresente sua empresa, produtos e serviços em um só lugar.', 'Present your company, products, and services in one place.'), benefit: local('Facilitar a descoberta da empresa e o contato.', 'Make your business easier to find and contact.'), deliverables: [local('Apresentação da empresa, dos produtos e serviços', 'Company, product, and service information')] },
  { slug: 'catalogos-digitais', category: 'websites' as const, icon: BookOpen, title: local('Catálogos Digitais', 'Digital Catalogs'), price: 497, description: local('Organize produtos ou serviços por categoria.', 'Organize products or services by category.'), benefit: local('Ajudar o cliente a comparar e pedir orçamento.', 'Help customers compare options and request a quote.'), deliverables: [local('Vitrine organizada por categorias', 'A catalog organized by category')] },
  { slug: 'portfolios', category: 'websites' as const, icon: AppWindow, title: local('Portfólios Profissionais', 'Professional Portfolios'), price: 497, description: local('Apresente seus projetos, sua trajetória e os canais de contato.', 'Showcase your projects, background, and contact channels.'), benefit: local('Compartilhar seu trabalho com clientes e recrutadores.', 'Share your work with clients and recruiters.'), deliverables: [local('Seções para projetos, trajetória e contato', 'Sections for projects, background, and contact')] },
  { slug: 'lojas-virtuais', category: 'websites' as const, icon: ShoppingBag, title: local('Lojas Virtuais', 'Online Stores'), price: 1497, description: local('Uma vitrine organizada com produtos, variações e jornada de compra.', 'An organized storefront with products, variants, and a shopping flow.'), benefit: local('Facilitar a escolha e o fechamento de pedidos.', 'Make it easier to choose products and place orders.'), deliverables: [local('Vitrine de produtos com variações', 'A storefront with product variants'), local('Fluxo de compra', 'A shopping flow')] },
  { slug: 'agendamento', category: 'systems' as const, icon: CalendarDays, title: local('Sistemas de Agendamento', 'Booking Systems'), price: 997, description: local('Apresente os horários disponíveis por serviço e profissional.', 'Show available times by service and team member.'), benefit: local('Reduzir a troca de mensagens para marcar horários.', 'Reduce the back-and-forth of arranging appointments.'), deliverables: [local('Exibição de horários por serviço e profissional', 'Availability by service and team member')] },
  { slug: 'agentes-ia', category: 'ai' as const, icon: Bot, title: local('Agentes de Inteligência Artificial', 'AI Agents'), description: local('Responda perguntas recorrentes e encaminhe os casos à equipe.', 'Answer common questions and hand requests over to the team.'), benefit: local('Liberar tempo da equipe para atendimentos complexos.', 'Give the team more time for complex requests.'), deliverables: [local('Respostas para perguntas recorrentes', 'Answers to common questions'), local('Encaminhamento para a equipe', 'Handoff to the team')] },
  { slug: 'automacoes', category: 'automation' as const, icon: Workflow, title: local('Automações Empresariais', 'Business Automation'), description: local('Conecte ferramentas e organize tarefas repetitivas.', 'Connect tools and organize recurring tasks.'), benefit: local('Diminuir retrabalho e manter informações alinhadas.', 'Reduce rework and keep information in sync.'), deliverables: [local('Conexão entre ferramentas', 'Connections between tools'), local('Fluxos para tarefas recorrentes', 'Workflows for recurring tasks')] },
  { slug: 'sistemas-personalizados', category: 'systems' as const, icon: CodeXml, title: local('Sistemas Personalizados', 'Custom Systems'), quoteOnly: true, description: local('Reúna os dados e etapas de trabalho que fazem parte da sua rotina.', 'Bring the data and steps of your daily work together.'), benefit: local('Centralizar informações e facilitar o acompanhamento.', 'Centralize information and make progress easier to track.'), deliverables: [local('Organização de dados e etapas de trabalho conforme o escopo', 'Data and workflow organization based on the scope')] },
  { slug: 'manutencao', category: 'websites' as const, icon: Wrench, title: local('Manutenção de Sites', 'Website Maintenance'), price: 99, monthly: true, description: local('Planeje ajustes e atualizações após a publicação.', 'Plan adjustments and updates after launch.'), benefit: local('Manter conteúdo e funcionalidades em dia.', 'Keep content and features up to date.'), deliverables: [local('Ajustes e atualizações após a publicação', 'Post-launch adjustments and updates')] },
  {
    icon: CalendarDays, slug: 'odontoflow', category: 'dental' as const, title: local('OdontoFlow', 'OdontoFlow'), quoteOnly: true,
    description: local('Website para clínicas odontológicas com uma experiência de demonstração de agendamento.', 'Website for dental clinics with a demo booking experience.'),
    benefit: local('Organize tratamentos, perguntas frequentes e solicitações em um só lugar.', 'Keep treatments, questions, and inquiries in one place.'),
    deliverables: [local('Página com tratamentos e perguntas frequentes', 'A site with treatments and FAQs'), local('Demonstração de agendamento', 'Booking demo')],
    audience: local('Clínicas odontológicas', 'Dental clinics'),
  },
]

export const serviceCategories = {
  websites: local('Websites', 'Websites'),
  systems: local('Sistemas personalizados', 'Custom systems'),
  automation: local('Automação', 'Automation'),
  ai: local('Inteligência artificial', 'Artificial intelligence'),
  dental: local('Soluções odontológicas', 'Dental solutions'),
}

export type Plan = {
  slug: string
  name: Localized
  description: Localized
  audience: Localized
  setup?: number
  monthly?: number
  setupOffer?: number
  monthlyOffer?: number
  recommended?: boolean
  features: readonly Localized[]
  benefit?: Localized
  terms?: Localized
  estimate?: Localized
  quoteUrl?: string
}

export const serviceTints: Readonly<Record<string, string>> = {
  'landing-pages': '#8753e5',
  'sites-institucionais': '#3f71df',
  'catalogos-digitais': '#078aa7',
  portfolios: '#9260d5',
  'lojas-virtuais': '#087b68',
  agendamento: '#07887e',
  'agentes-ia': '#8a4cde',
  automacoes: '#a56315',
  'sistemas-personalizados': '#5a64cf',
  manutencao: '#4976a2',
  odontoflow: '#0784ad',
}

const assistantPlans: readonly Plan[] = [
  {
    slug: 'essential', name: local('Essencial', 'Essential'), setup: 1290, monthly: 199,
    description: local('Uma página comercial e um primeiro fluxo de atendimento.', 'A commercial page and an initial customer support flow.'),
    audience: local('Para quem recebe perguntas recorrentes no WhatsApp.', 'For businesses that receive recurring questions on WhatsApp.'),
    features: [
      local('Landing page inclusa', 'Landing page included'), local('Agente de IA no WhatsApp', 'WhatsApp AI agent'),
      local('Atendimento personalizado', 'Tailored support'), local('Respostas automáticas', 'Automated replies'),
      local('Encaminhamento para atendimento humano', 'Handoff to a person'),
    ],
  },
  {
    slug: 'professional', name: local('Profissional', 'Professional'), setup: 1690, monthly: 300, recommended: true,
    description: local('Atendimento automatizado com organização de horários.', 'Automated support with appointment scheduling.'),
    audience: local('Para equipes que trabalham com agendamento.', 'For teams that work by appointment.'),
    features: [
      local('Tudo do Essencial', 'Everything in Essential'), local('Agendamento automático', 'Automated scheduling'),
      local('Integração com Google Agenda', 'Google Calendar integration'), local('Cadastro básico de clientes', 'Basic customer records'),
      local('Relatório mensal', 'Monthly report'), local('Atendimento personalizado por segmento', 'Support tailored to your industry'),
    ],
  },
  {
    slug: 'custom', name: local('Personalizado', 'Custom'), setup: 2990, monthly: 599,
    description: local('Fluxos de atendimento e integrações para rotinas mais complexas.', 'Support flows and integrations for more complex workflows.'),
    audience: local('Para operações que precisam conectar várias ferramentas.', 'For operations that need to connect multiple tools.'),
    features: [
      local('Tudo do Profissional', 'Everything in Professional'), local('Integrações personalizadas', 'Custom integrations'),
      local('Qualificação de leads', 'Lead qualification'), local('Fluxos avançados de atendimento', 'Advanced support flows'),
      local('Relatórios avançados', 'Advanced reports'), local('Suporte prioritário', 'Priority support'),
    ],
  },
]

export const planGroups = [
  { id: 'atendimento', title: local('Atendimento e automação', 'Support and automation'), plans: assistantPlans },
]

export const commercialCopy = {
  pt: {
    quote: 'Solicitar orçamento', similar: 'Quero um projeto semelhante', visit: 'Visualizar projeto',
    message: (topic: string) => `Olá! Gostaria de solicitar um orçamento para ${topic}.`,
    similarMessage: (project: string) => `Olá! Vi o projeto ${project} no seu portfólio e gostaria de solicitar um orçamento para uma solução semelhante.`,
    from: 'A partir de', perMonth: '/mês', consultation: 'Sob consulta', quoteOnly: 'Sob orçamento',
    serviceNote: 'Valores iniciais, sujeitos ao escopo e à confirmação em orçamento.',
    heroIntro: 'Crio sites para apresentar empresas e receber pedidos, sistemas para organizar rotinas e automações para reduzir tarefas repetitivas no atendimento.',
    heroScope: 'Consulte o que cada serviço inclui. A proposta confirma os valores, as mensalidades aplicáveis e custos de terceiros, como domínio, hospedagem ou licenças.',
    projectIntro: 'Do site institucional ao agendamento online.',
    planTitle: 'Planos e preços', planIntro: 'Propostas de atendimento com IA, sob consulta e sujeitas à disponibilidade e à validação técnica.',
    planNote: 'Limites de utilização, infraestrutura, suporte e funcionalidades serão definidos na proposta comercial.',
    recommended: 'Recomendado', setup: 'Implantação', monthly: 'Mensalidade sugerida',
  },
  en: {
    quote: 'Request a quote', similar: 'I want a similar project', visit: 'View project',
    message: (topic: string) => `Hi! I’d like to request a quote for ${topic}.`,
    similarMessage: (project: string) => `Hi! I saw ${project} in your portfolio and would like a quote for a similar solution.`,
    from: 'Starting at', perMonth: '/month', consultation: 'By consultation', quoteOnly: 'Custom quote',
    serviceNote: 'Starting prices are subject to scope and confirmation in a quote.',
    heroIntro: 'I build websites that showcase businesses and collect inquiries, systems that organize daily work, and automations that reduce repetitive support tasks.',
    heroScope: 'Check what each service includes. The quote confirms pricing, any monthly fees, and third-party costs such as domains, hosting, or licenses.',
    projectIntro: 'From a company website to online booking.',
    planTitle: 'Plans and pricing', planIntro: 'AI support proposals are subject to consultation, availability, and technical review.',
    planNote: 'Usage limits, infrastructure, support, and features will be defined in the proposal.',
    recommended: 'Recommended', setup: 'Setup', monthly: 'Suggested monthly fee',
  },
} satisfies Record<Locale, unknown>
