import { local } from '../commercial'
import type { Locale } from '../content'

type Line = Record<Locale, string>

export type DemoItem = {
  name: Line
  description: Line
  price?: number
  category?: Line
  sizes?: string[]
  colors?: Record<Locale, string[]>
}

export type DemoSite = {
  slug: string
  name: string
  category: 'landing' | 'institutional' | 'ecommerce'
  theme: string
  headline: Line
  imageAlt: Line
  intro: Line
  listingTitle: Line
  items: readonly DemoItem[]
  team: readonly { role: Line; description: Line }[]
  info: readonly Line[]
  gallery: readonly Line[]
}

export const demoSites: readonly DemoSite[] = [
  {
    slug: "barber-studio", name: "Barber Studio", category: 'landing', theme: 'barber',
    imageAlt: local("Interior de barbearia com cadeiras pretas e iluminação dourada", "Barbershop interior with black chairs and golden lighting"),
    headline: local("Corte com identidade.", "Cuts with character."),
    intro: local("Barbearia clássica, acabamento preciso e uma rotina sem pressa.", "Classic barbering, precise finishes, and a relaxed experience."),
    listingTitle: local("Serviços da barbearia", "Barbershop services"),
    items: [
      { name: local("Corte clássico", "Classic cut"), description: local("Tesoura e máquina para um acabamento natural.", "Scissor and clipper work for a natural finish."), price: 65 },
      { name: local("Barba completa", "Full beard service"), description: local("Toalha quente e contornos definidos.", "Hot towel and defined lines."), price: 45 },
      { name: local("Corte e barba", "Cut and beard"), description: local("Os dois serviços no mesmo horário.", "Both services in one visit."), price: 95 },
    ],
    team: [{ role: local("Equipe de corte", "Cutting team"), description: local("Cortes clássicos, degradês e finalização.", "Classic cuts, fades, and styling.") }, { role: local("Equipe de barba", "Beard team"), description: local("Modelagem, contorno e toalha quente.", "Shaping, lining, and hot towel.") }],
    info: [local("Segunda a sábado, das 10h às 19h.", "Monday to Saturday, 10 a.m.–7 p.m."), local("Unidade ilustrativa. A localização seria informada ao agendar.", "Sample location. A live business would share its address when booking.")],
    gallery: [local("Degradê clássico", "Classic fade"), local("Acabamento de barba", "Beard detailing"), local("Ferramentas de corte", "Cutting tools")],
  },
  {
    slug: "beauty-concept", name: "Beauty Concept", category: 'landing', theme: 'hair',
    imageAlt: local("Salão de cabelo com espelhos altos e decoração lilás", "Hair salon with tall mirrors and lilac decor"),
    headline: local("Seu cabelo, do seu jeito.", "Hair that feels like you."),
    intro: local("Um estúdio para cortes, cor e finalização com atenção à sua rotina.", "A studio for cuts, color, and styling that fits your routine."),
    listingTitle: local("Menu do estúdio", "Studio menu"),
    items: [
      { name: local("Corte e finalização", "Cut and style"), description: local("Um corte pensado para a textura do seu cabelo.", "A cut tailored to your hair texture."), price: 120 },
      { name: local("Escova e modelagem", "Blowout and styling"), description: local("Finalização suave ou com movimento.", "Smooth styling or added movement."), price: 80 },
      { name: local("Tratamento capilar", "Hair treatment"), description: local("Cuidado conforme a necessidade dos fios.", "Care tailored to your hair’s needs."), price: 150 },
    ],
    team: [{ role: local("Corte e estilo", "Cut and style"), description: local("Planejamento do corte e recomendações de finalização.", "Cut planning and styling suggestions.") }, { role: local("Cor e tratamento", "Color and care"), description: local("Avaliação dos fios para alinhar as opções de atendimento.", "Hair assessment to discuss suitable service options.") }],
    info: [local("Terça a sábado, das 9h às 18h.", "Tuesday to Saturday, 9 a.m.–6 p.m."), local("Use o formulário do estúdio para experimentar o contato.", "Use the studio form to try the contact flow.")],
    gallery: [local("Ondas naturais", "Natural waves"), local("Corte bob", "Bob cut"), local("Finalização no estúdio", "Styling in the studio")],
  },
  {
    slug: "ink-studio", name: "Ink Studio", category: 'landing', theme: 'ink',
    imageAlt: local("Estúdio de tatuagem com maca e iluminação vermelha", "Tattoo studio with a treatment table and red lighting"),
    headline: local("Histórias marcadas na pele.", "Stories in ink."),
    intro: local("Um estúdio para projetos autorais, do primeiro esboço à sessão.", "A studio for custom pieces, from first sketch to session."),
    listingTitle: local("Estilos de tatuagem", "Tattoo styles"),
    items: [
      { name: local("Fine line", "Fine line"), description: local("Traços delicados e composições precisas.", "Delicate lines and precise compositions.") },
      { name: local("Blackwork", "Blackwork"), description: local("Formas gráficas com contraste marcado.", "Graphic shapes with bold contrast.") },
      { name: local("Projeto autoral", "Custom design"), description: local("Ilustração desenvolvida a partir da sua ideia.", "An illustration developed from your idea.") },
    ],
    team: [{ role: local("Artista de traço fino", "Fine-line artist"), description: local("Composições botânicas e desenhos delicados.", "Botanical compositions and delicate designs.") }, { role: local("Artista de blackwork", "Blackwork artist"), description: local("Formas abstratas e trabalho de contraste.", "Abstract shapes and contrast work.") }],
    info: [local("Sessões sob agendamento.", "Sessions by appointment."), local("A proposta considera ideia, tamanho e região do corpo.", "The quote considers the idea, size, and body placement.")],
    gallery: [local("Composição botânica", "Botanical design"), local("Blackwork abstrato", "Abstract blackwork"), local("Sessão no estúdio", "Studio session")],
  },
  {
    slug: "sacred-store", name: "Sacred Store", category: 'ecommerce', theme: 'sacred',
    imageAlt: local("Prateleiras de madeira com peças devocionais artesanais", "Wooden shelves with artisan devotional goods"),
    headline: local("Peças para momentos de fé.", "Pieces for moments of faith."),
    intro: local("Artigos de devoção e presentes com materiais naturais e acabamento artesanal.", "Devotional goods and gifts made with natural materials and an artisanal finish."),
    listingTitle: local("Catálogo artesanal", "Artisan catalog"),
    items: [
      { name: local("Terço de madeira", "Wooden rosary"), description: local("Contas de madeira com cordão e cruz.", "Wooden beads on a cord with a cross."), price: 49, category: local("Devoção", "Devotion") },
      { name: local("Vela em cerâmica", "Ceramic candle"), description: local("Vela em recipiente reutilizável.", "A candle in a reusable ceramic holder."), price: 58, category: local("Velas", "Candles") },
      { name: local("Cruz decorativa", "Decorative cross"), description: local("Peça de madeira com acabamento natural.", "A wooden piece with a natural finish."), price: 72, category: local("Decoração", "Decor") },
    ],
    team: [],
    info: [],
    gallery: [],
  },
  {
    slug: "odonto-prime", name: "Odonto Prime", category: 'institutional', theme: 'odonto',
    imageAlt: local("Recepção de clínica em branco e azul", "White and blue clinic reception"),
    headline: local("Cuidado para o seu sorriso.", "Care for your smile."),
    intro: local("Conheça o espaço e escolha o atendimento que deseja simular.", "Explore the space and choose the appointment you’d like to simulate."),
    listingTitle: local("Tratamentos e especialidades", "Treatments and specialties"),
    items: [
      { name: local("Avaliação inicial", "Initial assessment"), description: local("Conversa sobre as suas necessidades e próximos passos.", "A conversation about your needs and next steps.") },
      { name: local("Prevenção", "Preventive care"), description: local("Acompanhamento e orientação de saúde bucal.", "Continuing care and oral health guidance.") },
      { name: local("Ortodontia", "Orthodontics"), description: local("Avaliação das opções de alinhamento.", "An assessment of alignment options.") },
    ],
    team: [{ role: local("Equipe de atendimento", "Patient care team"), description: local("Acolhimento, triagem e organização dos horários.", "Patient welcome, intake, and booking.") }, { role: local("Equipe clínica ilustrativa", "Illustrative clinical team"), description: local("Perfis demonstrativos para apresentar as especialidades.", "Demo profiles to showcase the specialties.") }],
    info: [local("Segunda a sexta, das 8h às 18h.", "Monday to Friday, 8 a.m.–6 p.m."), local("Agende uma avaliação ilustrativa pelo formulário.", "Schedule an illustrative assessment in the form.")],
    gallery: [local("Consultório", "Treatment room"), local("Instrumentos clínicos", "Clinical instruments"), local("Uniforme da equipe", "Team uniform")],
  },
  {
    slug: "essence-beauty", name: "Essence Beauty", category: 'institutional', theme: 'essence',
    imageAlt: local("Sala de tratamentos com iluminação quente e tecidos rosé", "Treatment room with warm lighting and rose-colored linens"),
    headline: local("Seu momento de cuidado.", "Your moment of care."),
    intro: local("Conheça os procedimentos e imagine uma pausa para cuidar de si.", "Explore the treatments and picture taking a moment for yourself."),
    listingTitle: local("Rituais de cuidado", "Care rituals"),
    items: [
      { name: local("Limpeza de pele", "Facial cleansing"), description: local("Sessão de cuidado facial com etapas definidas na avaliação.", "Facial care with steps determined during assessment.") },
      { name: local("Ritual de hidratação", "Hydration ritual"), description: local("Cuidados para conforto e hidratação da pele.", "Care designed for comfort and skin hydration.") },
      { name: local("Massagem relaxante", "Relaxing massage"), description: local("Sessão voltada ao bem-estar e ao relaxamento.", "A session focused on well-being and relaxation.") },
    ],
    team: [],
    info: [local("Atendimento com horário marcado.", "By appointment."), local("Orçamentos e horários podem ser solicitados no formulário.", "Use the form to request a quote or an appointment.")],
    gallery: [local("Ambiente e materiais", "Space and materials"), local("Produtos ilustrativos", "Illustrative products"), local("Preparação para atendimento", "Session preparation")],
  },
  {
    slug: "torque-garage", name: "Torque Garage", category: 'institutional', theme: 'torque',
    imageAlt: local("Veículo em uma oficina com elevadores laranja", "Car in a garage with orange vehicle lifts"),
    headline: local("Seu carro pronto para a rotina.", "Get your car ready for everyday driving."),
    intro: local("Uma oficina para organizar a manutenção e entender o que seu veículo precisa.", "A workshop for planning maintenance and understanding what your vehicle needs."),
    listingTitle: local("Serviços da oficina", "Workshop services"),
    items: [
      { name: local("Revisão preventiva", "Preventive maintenance"), description: local("Conferência dos pontos de manutenção do veículo.", "A check of key vehicle maintenance items.") },
      { name: local("Freios e suspensão", "Brakes and suspension"), description: local("Inspeção de desgaste e avaliação de ruídos.", "Inspect wear and assess unusual sounds.") },
      { name: local("Troca de óleo e filtros", "Oil and filter change"), description: local("Avaliação dos itens de troca conforme o modelo.", "Review replacement needs for your model.") },
    ],
    team: [],
    info: [local("Segunda a sexta, das 8h às 18h.", "Monday to Friday, 8 a.m.–6 p.m."), local("Descreva no formulário o modelo do veículo e a manutenção desejada.", "Use the form to describe the vehicle model and the service you need.")],
    gallery: [local("Inspeção de pneus", "Tire inspection"), local("Peças de freio", "Brake components"), local("Revisão do motor", "Engine inspection")],
  },
  {
    slug: "urban-wear", name: "Urban Wear", category: 'ecommerce', theme: 'urban',
    imageAlt: local("Arara de roupas em tons neutros", "Rack of neutral-colored clothing"),
    headline: local("Peças para repetir.", "Pieces worth repeating."),
    intro: local("Uma coleção de básicos para combinar ao longo da semana.", "A collection of essentials to mix and match throughout the week."),
    listingTitle: local("Coleção de essenciais", "Essentials collection"),
    items: [
      { name: local("Camiseta Everyday", "Everyday tee"), description: local("Camiseta de corte reto com gola redonda.", "A straight-cut crew-neck T-shirt."), price: 89, category: local("Camisetas", "T-shirts"), sizes: ["P","M","G"], colors: { pt: ["Areia","Branco"], en: ["Sand","White"] } },
      { name: local("Jaqueta City", "City jacket"), description: local("Jaqueta leve com zíper frontal e bolsos.", "A lightweight zip-front jacket with pockets."), price: 229, category: local("Jaquetas", "Jackets"), sizes: ["P","M","G"], colors: { pt: ["Preto","Grafite"], en: ["Black","Charcoal"] } },
      { name: local("Jeans Straight", "Straight jeans"), description: local("Jeans de perna reta com cintura média.", "Straight-leg, mid-rise jeans."), price: 189, category: local("Calças", "Trousers"), sizes: ["38","40","42"], colors: { pt: ["Índigo","Preto"], en: ["Indigo","Black"] } },
    ],
    team: [],
    info: [],
    gallery: [],
  },
]

export function demoImage(slug: string, index: number, base = '../../') {
  return `${base}demo-media/${slug}/${index}.webp`
}
