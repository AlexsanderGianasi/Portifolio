import { local } from './commercial'
import { journeyChapters } from './journey-content'
import { projects } from './portfolio-projects'

export const skillLevel = {
  applied: local('Aplicado em projetos', 'Used in projects'),
  practical: local('Conhecimento prático', 'Practical experience'),
  deepening: local('Em aprofundamento', 'Developing further'),
  learning: local('Em aprendizado', 'Currently learning'),
  foundations: local('Fundamentos', 'Foundations'),
}

type Level = keyof typeof skillLevel
type Localized = ReturnType<typeof local>

export type Technology = {
  name: string
  level: Level
  note?: Localized
  deepening?: boolean
}

type TechnologyGroup = {
  id: 'frontend' | 'backend' | 'tooling' | 'ai' | 'fundamentals'
  title: Localized
  intro: Localized
  technologies: readonly Technology[]
}

export const technologyGroups: readonly TechnologyGroup[] = [
  {
    id: 'frontend', title: local('Front-end', 'Front end'),
    intro: local('Desenvolvo interfaces responsivas e interações web. Cada tecnologia abaixo tem uma aplicação visível no portfólio.', 'I build responsive interfaces and web interactions. Each technology below has a visible use in this portfolio.'),
    technologies: [
      { name: 'HTML', level: 'applied' }, { name: 'CSS', level: 'applied' }, { name: 'JavaScript', level: 'applied' },
      { name: 'TypeScript', level: 'applied' }, { name: 'React', level: 'applied' },
      { name: 'Next.js', level: 'applied', deepening: true }, { name: 'Tailwind CSS', level: 'applied', deepening: true },
      { name: 'Framer Motion', level: 'applied' },
    ],
  },
  {
    id: 'backend', title: local('Back-end', 'Back end'),
    intro: local('Meu primeiro contato foi em um projeto SaaS. Hoje aprofundo como APIs, dados e regras de negócio se conectam à interface.', 'I first explored back-end development through a SaaS project. I’m now studying how APIs, data, and business rules connect to the interface.'),
    technologies: [
      { name: 'APIs', level: 'practical', note: local('Exploro integrações e o fluxo de dados entre interfaces e serviços.', 'I explore integrations and how data flows between interfaces and services.') },
      { name: 'Node.js', level: 'deepening' }, { name: 'PostgreSQL', level: 'deepening' },
    ],
  },
  {
    id: 'tooling', title: local('Ferramentas e ambiente', 'Tools and workflow'),
    intro: local('Versionamento, prototipagem e ambientes para trabalhar e testar com mais organização.', 'Version control, prototyping, and development environments help me keep work and testing organized.'),
    technologies: [
      { name: 'Git', level: 'practical', note: local('Uso o histórico de alterações para acompanhar versões do código.', 'I use the change history to track versions of my code.') },
      { name: 'GitHub', level: 'practical', note: local('Uso meu perfil para reunir repositórios de código.', 'I use my profile to share code repositories.') },
      { name: 'Figma', level: 'practical', note: local('Uso na prototipagem de interfaces.', 'I use it to prototype interfaces.') },
      { name: 'Linux', level: 'practical' }, { name: 'Docker', level: 'deepening' }, { name: 'WSL', level: 'deepening' },
    ],
  },
  {
    id: 'ai', title: local('IA e automações', 'AI and automation'),
    intro: local('Uso IA para estudar, pesquisar, investigar falhas e apoiar a implementação, os testes e a documentação. Reviso as sugestões e verifico o comportamento do código antes de incorporá-lo.', 'I use AI to learn, research, investigate bugs, and support implementation, testing, and documentation. I review suggestions and verify how the code behaves before using it.'),
    technologies: [
      { name: 'Codex', level: 'practical' }, { name: 'Claude Code', level: 'practical' },
    ],
  },
  {
    id: 'fundamentals', title: local('Fundamentos de programação', 'Programming foundations'),
    intro: local('Estudo lógica e fundamentos para entender o comportamento do código e dividir problemas em partes menores.', 'I study logic and programming fundamentals to understand how code behaves and break problems into smaller pieces.'),
    technologies: [
      { name: 'C', level: 'foundations', deepening: true }, { name: 'Python', level: 'foundations' },
      { name: 'Lógica de programação', level: 'foundations' },
    ],
  },
]

export const technicalEvidence = projects.filter(project => project.technologies.some(name => technologyGroups.some(group =>
  group.technologies.some(technology => technology.name === name))))

type SoftSkill = {
  id: string
  title: Localized
  summary: Localized
  evidence?: Localized
  chapter: string
}

export const softSkills: readonly SoftSkill[] = [
  {
    id: 'curiosity', title: local('Curiosidade', 'Curiosity'),
    summary: local('Quero entender o que acontece por trás das coisas que uso.', 'I want to understand what happens behind the things I use.'),
    evidence: local('Ao criar um servidor de Minecraft, pesquisei como mantê-lo online sem depender do meu computador. Foi meu primeiro contato com hospedagem e infraestrutura.', 'When I created a Minecraft server, I researched how to keep it online independently of my computer. That was my first encounter with hosting and infrastructure.'), chapter: 'minecraft',
  },
  {
    id: 'autonomy', title: local('Autonomia', 'Initiative'),
    summary: local('Estudo por conta própria e aplico o que aprendo a necessidades concretas.', 'I learn independently and apply what I learn to real needs.'),
    evidence: local('Na HS Imãs, propus uma vitrine institucional para os produtos e serviços da empresa, desenvolvi a interface responsiva e entreguei o site.', 'For HS Imãs, I proposed a website to showcase the company’s products and services, built the responsive interface, and delivered it.'), chapter: 'primeiro-projeto',
  },
  {
    id: 'persistence', title: local('Persistência', 'Persistence'),
    summary: local('Ajusto a rotina quando preciso criar espaço para estudar.', 'I adjust my routine when I need to make time for study.'),
    evidence: local('Trabalho e deslocamento reduziram meu tempo de estudo. Com uma rotina mais organizada, voltei à programação e comecei Engenharia de Software.', 'Work and commuting left little time to study. Once my routine became more manageable, I returned to programming and began a Software Engineering degree.'), chapter: 'rotina',
  },
  {
    id: 'learning', title: local('Aprendizado contínuo', 'Continuous learning'),
    summary: local('Combino estudo independente, prática em projetos e formação acadêmica.', 'I combine independent study, hands-on projects, and academic training.'), chapter: 'evolucao',
  },
  {
    id: 'problems', title: local('Resolução de problemas', 'Problem-solving'),
    summary: local('Entendo a necessidade, comparo caminhos e testo o resultado.', 'I understand the need, compare approaches, and test the result.'), chapter: 'inteligencia-artificial',
  },
  {
    id: 'adaptability', title: local('Adaptabilidade', 'Adaptability'),
    summary: local('Passei dos fundamentos em C à construção de interfaces com JavaScript, TypeScript e React.', 'I went from learning C fundamentals to building interfaces with JavaScript, TypeScript, and React.'), chapter: 'descoberta',
  },
  {
    id: 'responsibility', title: local('Responsabilidade', 'Responsibility'),
    summary: local('Levo os compromissos assumidos em conta ao definir prioridades e organizar meu tempo.', 'I factor my commitments into how I set priorities and organize my time.'), chapter: 'proposito',
  },
  {
    id: 'communication', title: local('Comunicação', 'Communication'),
    summary: local('Valorizo explicar decisões e alinhar expectativas sobre o que pode ser entregue.', 'I value explaining decisions and setting clear expectations about what can be delivered.'), chapter: 'valores',
  },
  {
    id: 'honesty', title: local('Honestidade', 'Honesty'),
    summary: local('Procuro explicar com clareza o que já pratiquei e o que ainda estou estudando.', 'I try to be clear about what I’ve practiced and what I’m still learning.'), chapter: 'valores',
  },
  {
    id: 'discipline', title: local('Disciplina e constância', 'Discipline and consistency'),
    summary: local('Reservo tempo para estudar e retomo conceitos anteriores ao aplicá-los em novos projetos.', 'I make time to study and revisit earlier concepts when applying them to new projects.'), chapter: 'valores',
  },
]

export const aiChapter = journeyChapters.find(chapter => chapter.id === 'inteligencia-artificial')
export const valuesQuote = journeyChapters.find(chapter => chapter.id === 'valores')?.quote

export const learningRoadmap = [
  { status: local('Em curso', 'In progress'), title: local('Engenharia de Software', 'Software Engineering'), text: local('Aprofundo os fundamentos de desenvolvimento na graduação.', 'I’m deepening my software development foundations through my degree.') },
  { status: local('Em aprofundamento', 'Developing further'), title: local('Web, servidores e dados', 'Web, servers, and data'), text: local('Sigo estudando Next.js, Tailwind CSS, Node.js e PostgreSQL.', 'I’m continuing to study Next.js, Tailwind CSS, Node.js, and PostgreSQL.') },
  { status: local('Objetivo', 'Goal'), title: local('Desenvolvimento full stack', 'Full-stack development'), text: local('Quero conectar melhor o trabalho de interface, as regras de negócio e a persistência de dados.', 'I want to connect interface work, business rules, and data persistence more effectively.') },
]
