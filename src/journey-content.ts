import { local } from './commercial.ts'

type Localized = ReturnType<typeof local>
type Scene = 'curiosity' | 'minecraft' | 'study' | 'routine-cinematic' | 'fatherhood' | 'development' | 'hs-imas' | 'ai' | 'future'

type Chapter = {
  id: string
  label: Localized
  title: Localized
  paragraphs: readonly Localized[]
  scene?: Scene
  layout?: 'aside' | 'sticky' | 'warm'
  quote?: Localized
}

export const journeyHero = {
  label: local('Minha trajetória', 'My journey'),
  title: [local('Muito além', 'More than'), local('do código.', 'code.')],
  subtitle: local('Todo desenvolvedor tem uma história. Esta é a minha.', 'Every developer has a story. This is mine.'),
  description: local(
    'Tenho 22 anos e sou apaixonado por tecnologia, aprendizado e pela possibilidade de transformar ideias em realidade. Minha jornada começou com a curiosidade e continua sendo construída através de novos desafios, conhecimentos e propósitos.',
    'I’m 22 and passionate about technology, learning, and turning ideas into reality. My journey began with curiosity and continues through new challenges, new things to learn, and new reasons to keep going.',
  ),
  explore: local('Explorar minha história', 'Explore my story'),
  projects: local('Conhecer meus projetos', 'Explore my projects'),
  image: { src: './images/journey/hero.webp', width: 1200, height: 896, alt: local('Ilustração de Alex com moletom roxo, gesticulando com uma das mãos', 'Illustration of Alex in a purple hoodie, gesturing with one hand') },
}

export const journeyScenes: Record<Scene, { width?: number; height: number; alt: Localized; caption?: Localized }> = {
  curiosity: { height: 686, alt: local('Ilustração de Alex adolescente explorando um computador antigo', 'Illustration of a teenage Alex exploring an old computer') },
  minecraft: { height: 686, alt: local('Ilustração de Alex adolescente diante de um computador antigo com uma cena de Minecraft', 'Illustration of a teenage Alex at an old computer with a Minecraft scene') },
  study: { height: 686, alt: local('Ilustração de Alex de óculos diante de um livro aberto', 'Illustration of Alex wearing glasses in front of an open book') },
  'routine-cinematic': { width: 1152, height: 649, alt: local('Ilustração de Alex cansado à mesa, com luminária, caderno aberto e relógio marcando 18h40', 'Illustration of a tired Alex at a desk with a lamp, an open notebook, and a clock showing 6:40 p.m.') },
  fatherhood: { height: 687, alt: local('Ilustração de Alex abraçando a filha', 'Illustration of Alex hugging his daughter') },
  development: { height: 686, alt: local('Ilustração de Alex trabalhando com um laptop, anotações e livros', 'Illustration of Alex working with a laptop, notes, and books') },
  'hs-imas': {
    width: 1440, height: 810,
    alt: local('Ilustração de Alex apresentando o site da HS Imãs em um notebook', 'Illustration of Alex presenting the HS Imãs website on a laptop'),
    caption: local('Ilustração do projeto HS Imãs', 'Illustration of the HS Imãs project'),
  },
  ai: { width: 1152, height: 648, alt: local('Ilustração de Alex com óculos, um notebook, um robô e painéis de ferramentas de IA', 'Illustration of Alex with glasses, a laptop, a robot, and AI tool panels') },
  future: { width: 1152, height: 648, alt: local('Ilustração de Alex olhando para um horizonte de montanhas enquanto um foguete decola', 'Illustration of Alex looking toward a mountain horizon as a rocket takes off') },
}

export const journeyChapters: readonly Chapter[] = [
  {
    id: 'curiosidade', label: local('Curiosidade', 'Curiosity'), title: local('Tudo começou com a curiosidade.', 'It all began with curiosity.'),
    scene: 'curiosity',
    paragraphs: [
      local('Meu primeiro contato com um computador foi usando o da minha irmã. Eu queria saber o que cada programa fazia e aprendia explorando por conta própria.', 'My first experience with a computer was on my sister’s. I wanted to know what each program did, so I learned by exploring on my own.'),
      local('Por volta dos 13 anos, passei a ter meu primeiro computador. Fiz um curso de informática e continuei experimentando. Quanto mais coisas eu conseguia fazer sozinho, mais perguntas surgiam.', 'I got my first computer around age 13. I took a computer skills course and kept experimenting. The more I learned to do on my own, the more questions I had.'),
    ],
    quote: local('Antes de aprender a programar, eu já havia aprendido a gostar de descobrir.', 'Before I learned to code, I had already learned to love discovering how things work.'),
  },
  {
    id: 'minecraft', label: local('Minecraft', 'Minecraft'), title: local('De Minecraft às primeiras linhas de código.', 'From Minecraft to my first lines of code.'),
    scene: 'minecraft',
    paragraphs: [
      local('Quando criei um servidor de Minecraft, surgiu uma pergunta que me interessava tanto quanto o jogo: como manter o servidor online sem depender do meu computador pessoal?', 'When I set up a Minecraft server, I had a question that interested me as much as the game: how could I keep it online without relying on my own computer?'),
      local('Foi meu primeiro contato com hospedagem e infraestrutura. Configurar o servidor me fez prestar atenção ao que acontece por trás de uma experiência que, para quem joga, parece simples.', 'That was my first encounter with hosting and infrastructure. Setting up the server made me pay attention to what happens behind an experience that looks simple to the player.'),
    ],
  },
  {
    id: 'descoberta', label: local('Descoberta', 'Discovery'), title: local('Descobrindo o que queria para minha vida.', 'Figuring out what I wanted to do.'),
    scene: 'study', layout: 'sticky',
    paragraphs: [
      local('Durante a pandemia, comecei a pesquisar profissões do futuro. Encontrei programação e passei a estudar pela internet, com materiais do Programador BR e do Curso em Vídeo, do Gustavo Guanabara.', 'During the pandemic, I started researching careers with a future. I came across programming and began studying online with material from Programador BR and Gustavo Guanabara’s Curso em Vídeo.'),
      local('Estudei os fundamentos da linguagem C e me interessei por JavaScript. Mais adiante, TypeScript e React entraram na minha prática enquanto eu aprendia a construir interfaces.', 'I studied the fundamentals of C and became interested in JavaScript. Later, I began using TypeScript and React as I learned to build interfaces.'),
    ],
  },
  {
    id: 'rotina', label: local('Rotina', 'Routine'), title: local('Quando o tempo se tornou meu maior desafio.', 'When time became my biggest challenge.'),
    scene: 'routine-cinematic', layout: 'aside',
    paragraphs: [
      local('Eu saía cedo para trabalhar e voltava no início da noite. Entre o deslocamento e o trabalho, sobrava pouco tempo para estudar com regularidade.', 'I left early for work and got home in the early evening. Between commuting and working, I had little time left to study regularly.'),
      local('Precisei dar prioridade ao trabalho por um período. Continuei querendo voltar à programação quando conseguisse organizar melhor minha rotina.', 'For a while, I had to prioritize work. I still wanted to return to programming once I could put together a more manageable routine.'),
    ],
  },
  {
    id: 'proposito', label: local('Propósito', 'Purpose'), title: local('Um novo propósito.', 'A new sense of purpose.'),
    scene: 'fatherhood', layout: 'warm',
    paragraphs: [
      local('Quando soube que seria pai, repensei minhas prioridades. Procurei um trabalho mais perto de casa para ter mais tempo com minha família e conseguir voltar a estudar.', 'When I found out I was going to be a father, I reconsidered my priorities. I looked for work closer to home so I could spend more time with my family and get back to studying.'),
      local('Com a rotina mais organizada, retomei a programação e comecei a graduação em Engenharia de Software. Hoje sigo estudando e construindo um futuro com mais possibilidades para nós.', 'With a more manageable routine, I returned to programming and started a degree in Software Engineering. I’m still studying and working toward a future with more possibilities for us.'),
    ],
  },
  {
    id: 'primeiro-projeto', label: local('Primeiro projeto', 'First project'), title: local('Transformando conhecimento em realidade.', 'Putting what I learned into practice.'),
    scene: 'hs-imas',
    paragraphs: [
      local('Meu primeiro projeto comercial foi o site da HS Imãs. A empresa precisava apresentar seus produtos e serviços industriais e facilitar o contato com quem buscava uma solução magnética.', 'My first commercial project was the HS Imãs website. The company needed a way to present its industrial products and services and make it easier for people looking for a magnetic solution to get in touch.'),
      local('Propus uma vitrine institucional, desenvolvi a interface responsiva e entreguei o site. Foi a primeira vez que vi o que eu vinha estudando se tornar uma solução encomendada para uma necessidade real.', 'I proposed a company showcase, built the responsive interface, and delivered the site. It was the first time I saw what I had been studying turn into a commissioned solution for a real need.'),
    ],
  },
  {
    id: 'evolucao', label: local('Evolução', 'Growth'), title: local('Aprender, construir e evoluir.', 'Learning, building, and growing.'),
    scene: 'development', layout: 'sticky',
    paragraphs: [
      local('Depois das primeiras interfaces, passei a praticar com projetos pessoais e a aplicar o que aprendia em projetos reais. Um projeto SaaS me deu o primeiro contato com o back-end e ampliou o que eu queria entender sobre uma aplicação.', 'After building my first interfaces, I practiced through personal projects and applied what I was learning to real work. A SaaS project gave me my first exposure to back-end development and broadened what I wanted to understand about applications.'),
      local('Na graduação em Engenharia de Software, sigo aprofundando os fundamentos. Meu foco hoje é front-end, com o objetivo de evoluir para full stack e entender melhor como as partes de um produto se conectam.', 'I’m continuing to deepen my foundations through my Software Engineering degree. My focus today is front-end, and my goal is to grow into full-stack development and understand how the parts of a product fit together.'),
    ],
  },
  {
    id: 'inteligencia-artificial', label: local('IA', 'AI'), title: local('A inteligência artificial como aliada.', 'Artificial intelligence as a learning tool.'),
    scene: 'ai',
    paragraphs: [
      local('Uso IA para explorar ideias, comparar abordagens e tirar dúvidas enquanto estudo ou desenvolvo. Ferramentas como Codex e Claude Code me ajudam a investigar problemas e revisar hipóteses.', 'I use AI to explore ideas, compare approaches, and ask questions while I study or build. Tools like Codex and Claude Code help me investigate problems and review assumptions.'),
      local('Antes de aproveitar uma sugestão, procuro entender a lógica, testar o comportamento e verificar o resultado. Quero sair do processo sabendo explicar a decisão e o que aprendi com ela.', 'Before using a suggestion, I try to understand the reasoning, test the behavior, and verify the result. I want to come away able to explain the decision and what I learned from it.'),
    ],
  },
  {
    id: 'valores', label: local('Valores', 'Values'), title: local('Os princípios que orientam minha trajetória.', 'The principles that guide my journey.'),
    paragraphs: [],
    quote: local('Minha principal competição é comigo mesmo: quero continuar evoluindo e me tornar melhor do que fui ontem.', 'I’m competing with myself: I want to keep growing and become better than I was yesterday.'),
  },
  {
    id: 'futuro', label: local('Futuro', 'Future'), title: local('Minha história ainda está sendo escrita.', 'I’m still writing my story.'),
    scene: 'future',
    paragraphs: [
      local('Busco minha primeira oportunidade profissional na programação para aprender com pessoas experientes, contribuir com novos projetos e evoluir como desenvolvedor full stack.', 'I’m looking for my first professional opportunity in software development so I can learn from experienced people, contribute to new projects, and grow into a full-stack developer.'),
      local('No futuro, quero construir minha própria empresa. A responsabilidade com minha família dá sentido a esse plano e às escolhas que faço hoje.', 'In the future, I want to build my own company. My responsibility to my family gives that plan, and the choices I make today, a sense of purpose.'),
    ],
  },
]

export const journeySteps = {
  routine: [
    { time: '05:40', label: local('Saída de casa', 'Leave home') }, { time: '18:40', label: local('Retorno para casa', 'Return home') },
  ],
  project: [
    local('Entendi a necessidade', 'Understood the need'), local('Propus a vitrine', 'Proposed the showcase'),
    local('Desenvolvi o site', 'Built the site'), local('Entreguei o projeto', 'Delivered the project'),
  ],
  growth: [
    local('Fundamentos de programação', 'Programming fundamentals'), local('Desenvolvimento web e primeiras interfaces', 'Web development and first interfaces'),
    local('Projetos pessoais e reais', 'Personal and real-world projects'), local('Primeiro contato com back-end em um SaaS', 'First exposure to back-end through a SaaS project'),
    local('Engenharia de Software', 'Software Engineering'), local('Evolução em direção ao full stack', 'Growth toward full-stack development'),
  ],
  ai: [
    local('Curiosidade', 'Curiosity'), local('Pesquisa', 'Research'), local('Compreensão', 'Understanding'),
    local('Implementação', 'Implementation'), local('Validação', 'Validation'), local('Aprendizado', 'Learning'),
  ],
}

const sceneMotion: Record<string, { length: number; depth: number; drift: number; x: number; y: number; artLeft?: boolean; duration?: number }> = {
  abertura: { length: .93, depth: 690, drift: .86, x: 0, y: 0 },
  curiosidade: { length: 1.12, depth: 730, drift: 1, x: -92, y: -25, artLeft: true },
  minecraft: { length: 1.08, depth: 770, drift: 1, x: 68, y: 14 },
  descoberta: { length: 1.14, depth: 655, drift: .95, x: -78, y: -32, artLeft: true },
  rotina: { length: 1.12, depth: 625, drift: .86, x: 52, y: 23 },
  proposito: { length: 1.1, depth: 705, drift: .78, x: -55, y: -18, artLeft: true },
  'primeiro-projeto': { length: 1.3, depth: 745, drift: .93, x: 77, y: -6 },
  evolucao: { length: 1.27, depth: 640, drift: .72, x: 50, y: -39 },
  'inteligencia-artificial': { length: 1.25, depth: 730, drift: .9, x: -81, y: 7, artLeft: true },
  valores: { length: 1.15, depth: 790, drift: .6, x: 0, y: 0 },
  futuro: { length: .55, depth: 700, drift: .76, x: -65, y: -37, artLeft: true },
}

let position = 0
let worldZ = 0
export const journeyTimeline = ['abertura', ...journeyChapters.map(({ id }) => id)].map((id) => {
  const { x, y, depth, ...motion } = sceneMotion[id] ?? { length: 1, depth: 680, drift: .7, x: 0, y: 0 }
  const scene = { id, position, ...motion, camera: { x, y, z: worldZ } }
  position += scene.length
  worldZ += depth
  return scene
})

export const journeyValues = [
  { title: local('Sinceridade', 'Sincerity'), detail: local('Falo com clareza sobre o que sei, o que preciso aprender e o que posso entregar.', 'I’m clear about what I know, what I need to learn, and what I can deliver.') },
  { title: local('Honestidade', 'Honesty'), detail: local('Assumo minhas decisões e compartilho o andamento real do trabalho.', 'I own my decisions and share how work is actually going.') },
  { title: local('Positividade', 'Positivity'), detail: local('Diante de um problema, procuro entender o que ainda posso experimentar.', 'When I face a problem, I look for what I can still try.') },
  { title: local('Disciplina', 'Discipline'), detail: local('Organizo minha rotina para reservar tempo para estudar e praticar.', 'I organize my routine to make time for study and practice.') },
  { title: local('Foco', 'Focus'), detail: local('Defino o problema que quero resolver antes de escolher como resolvê-lo.', 'I define the problem before choosing how to solve it.') },
  { title: local('Constância', 'Consistency'), detail: local('Volto ao que aprendi e aplico esse conhecimento em novos projetos.', 'I revisit what I’ve learned and apply it in new projects.') },
]
