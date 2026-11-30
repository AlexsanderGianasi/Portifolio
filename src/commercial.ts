import { AppWindow, BookOpen, Bot, Building2, CalendarDays, CodeXml, LayoutTemplate, ShoppingBag, Workflow, Wrench } from 'lucide-react'
import { links } from './content'
import type { Locale } from './content'

export const local = (pt: string, en: string) => ({ pt, en })
const { format: currency } = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
export const brl = (value: number) => currency(value)
export const whatsapp = (message: string) => `${links.whatsapp}?text=${encodeURIComponent(message)}`

export const services = [
  { icon: LayoutTemplate, title: local('Landing Pages', 'Landing Pages'), price: 597, description: local('Uma página para apresentar uma oferta e receber contatos.', 'A focused page to present an offer and receive inquiries.'), benefit: local('Guiar visitantes até o orçamento ou a inscrição.', 'Guide visitors to a quote or signup.') },
  { icon: Building2, title: local('Sites Institucionais', 'Company Websites'), price: 997, description: local('Apresente sua empresa, produtos e serviços em um só lugar.', 'Present your company, products, and services in one place.'), benefit: local('Facilitar a descoberta da empresa e o contato.', 'Make your business easier to find and contact.') },
  { icon: BookOpen, title: local('Catálogos Digitais', 'Digital Catalogs'), price: 497, description: local('Organize produtos ou serviços por categoria.', 'Organize products or services by category.'), benefit: local('Ajudar o cliente a comparar e pedir orçamento.', 'Help customers compare options and request a quote.') },
  { icon: AppWindow, title: local('Portfólios Profissionais', 'Professional Portfolios'), price: 497, description: local('Apresente seus projetos, sua trajetória e os canais de contato.', 'Showcase your projects, background, and contact channels.'), benefit: local('Compartilhar seu trabalho com clientes e recrutadores.', 'Share your work with clients and recruiters.') },
  { icon: ShoppingBag, title: local('Lojas Virtuais', 'Online Stores'), price: 1497, description: local('Uma vitrine organizada com produtos, variações e jornada de compra.', 'An organized storefront with products, variants, and a shopping flow.'), benefit: local('Facilitar a escolha e o fechamento de pedidos.', 'Make it easier to choose products and place orders.') },
  { icon: CalendarDays, title: local('Sistemas de Agendamento', 'Booking Systems'), price: 997, description: local('Apresente os horários disponíveis por serviço e profissional.', 'Show available times by service and team member.'), benefit: local('Reduzir a troca de mensagens para marcar horários.', 'Reduce the back-and-forth of arranging appointments.') },
  { icon: Bot, title: local('Agentes de Inteligência Artificial', 'AI Agents'), description: local('Responda perguntas recorrentes e encaminhe os casos à equipe.', 'Answer common questions and hand requests over to the team.'), benefit: local('Liberar tempo da equipe para atendimentos complexos.', 'Give the team more time for complex requests.') },
  { icon: Workflow, title: local('Automações Empresariais', 'Business Automation'), description: local('Conecte ferramentas e organize tarefas repetitivas.', 'Connect tools and organize recurring tasks.'), benefit: local('Diminuir retrabalho e manter informações alinhadas.', 'Reduce rework and keep information in sync.') },
  { icon: CodeXml, title: local('Sistemas Personalizados', 'Custom Systems'), quoteOnly: true, description: local('Reúna os dados e etapas de trabalho que fazem parte da sua rotina.', 'Bring the data and steps of your daily work together.'), benefit: local('Centralizar informações e facilitar o acompanhamento.', 'Centralize information and make progress easier to track.') },
  { icon: Wrench, title: local('Manutenção de Sites', 'Website Maintenance'), price: 99, monthly: true, description: local('Planeje ajustes e atualizações após a publicação.', 'Plan adjustments and updates after launch.'), benefit: local('Manter conteúdo e funcionalidades em dia.', 'Keep content and features up to date.') },
]

export const plans = [
  {
    name: local('Essencial', 'Essential'), setup: 1290, monthly: 199,
    description: local('Uma página comercial e um primeiro fluxo de atendimento.', 'A commercial page and an initial customer support flow.'),
    audience: local('Para quem recebe perguntas recorrentes no WhatsApp.', 'For businesses that receive recurring questions on WhatsApp.'),
    features: [
      local('Landing page inclusa', 'Landing page included'), local('Agente de IA no WhatsApp', 'WhatsApp AI agent'),
      local('Atendimento personalizado', 'Tailored support'), local('Respostas automáticas', 'Automated replies'),
      local('Encaminhamento para atendimento humano', 'Handoff to a person'),
    ],
  },
  {
    name: local('Profissional', 'Professional'), setup: 1690, monthly: 300, recommended: true,
    description: local('Atendimento automatizado com organização de horários.', 'Automated support with appointment scheduling.'),
    audience: local('Para equipes que trabalham com agendamento.', 'For teams that work by appointment.'),
    features: [
      local('Tudo do Essencial', 'Everything in Essential'), local('Agendamento automático', 'Automated scheduling'),
      local('Integração com Google Agenda', 'Google Calendar integration'), local('Cadastro básico de clientes', 'Basic customer records'),
      local('Relatório mensal', 'Monthly report'), local('Atendimento personalizado por segmento', 'Support tailored to your industry'),
    ],
  },
  {
    name: local('Premium', 'Premium'), setup: 2990, monthly: 599,
    description: local('Fluxos de atendimento e integrações para rotinas mais complexas.', 'Support flows and integrations for more complex workflows.'),
    audience: local('Para operações que precisam conectar várias ferramentas.', 'For operations that need to connect multiple tools.'),
    features: [
      local('Tudo do Profissional', 'Everything in Professional'), local('Integrações personalizadas', 'Custom integrations'),
      local('Qualificação de leads', 'Lead qualification'), local('Fluxos avançados de atendimento', 'Advanced support flows'),
      local('Relatórios avançados', 'Advanced reports'), local('Suporte prioritário', 'Priority support'),
    ],
  },
]

export const commercialCopy = {
  pt: {
    quote: 'Solicitar orçamento', similar: 'Quero um projeto semelhante', visit: 'Visualizar projeto',
    message: (topic: string) => `Olá! Gostaria de solicitar um orçamento para ${topic}.`,
    similarMessage: (project: string) => `Olá! Vi o projeto ${project} no seu portfólio e gostaria de solicitar um orçamento para uma solução semelhante.`,
    from: 'A partir de', perMonth: '/mês', consultation: 'Sob consulta', quoteOnly: 'Sob orçamento',
    serviceNote: 'Valores iniciais, sujeitos ao escopo e à confirmação em orçamento.',
    projectIntro: 'Explore projetos publicados e modelos que podem ser adaptados ao seu negócio.',
    filter: 'Filtrar por categoria', empty: 'Ainda não há projetos nesta categoria.',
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
    projectIntro: 'Explore live work and models that can be adapted to your business.',
    filter: 'Filter by category', empty: 'There are no projects in this category yet.',
    planTitle: 'Plans and pricing', planIntro: 'AI support proposals are subject to consultation, availability, and technical review.',
    planNote: 'Usage limits, infrastructure, support, and features will be defined in the proposal.',
    recommended: 'Recommended', setup: 'Setup', monthly: 'Suggested monthly fee',
  },
} satisfies Record<Locale, unknown>
