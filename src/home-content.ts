import { local } from './commercial'

export const homeContent = {
  role: local('Desenvolvedor Front-End | Soluções Web, IA e Automações', 'Front-End Developer | Web Solutions, AI, and Automation'),
  intro: local(
    'Transformo ideias em soluções digitais modernas, desenvolvendo websites, interfaces e automações com foco em performance, experiência do usuário e necessidades reais de cada projeto.',
    'I turn ideas into websites, interfaces, and automations with a focus on performance, user experience, and the needs of each project.',
  ),
  explore: local('Ver meus projetos', 'View my projects'),
  exploreWork: local('Explore meu trabalho', 'Explore my work'),
  exploreServices: local('Conhecer meus serviços', 'Explore my services'),
  servicesTitle: local('Soluções digitais para o seu próximo projeto.', 'Digital solutions for your next project.'),
  servicesIntro: local('Desenvolvimento web, sistemas e automações pensados para transformar necessidades em soluções funcionais.', 'Web development, systems, and automation tailored to real needs.'),
  allServices: local('Conhecer todos os serviços', 'Explore all services'),
  available: local('Disponível para novos desafios', 'Available for new opportunities'),
  portfolioIntro: local('Alguns dos projetos que desenvolvi, unindo tecnologia, design e resultado.', 'Selected projects that bring together technology, design, and results.'),
  aboutLead: local('Mais do que código,', 'More than code,'),
  aboutHighlight: local('solução.', 'solutions.'),
  aboutIntro: local(
    'Minha jornada na programação começou há cerca de 4 a 5 anos, movida pela curiosidade sobre como a tecnologia funciona. Hoje, aplico esse conhecimento para criar sites, interfaces e automações que resolvem necessidades reais.',
    'I began learning to code about four to five years ago, curious about how technology works. Today I use what I’ve learned to build websites, interfaces, and automations that address real needs.',
  ),
  moreAbout: local('Conheça minha trajetória', 'Read about my background'),
  skillsTitle: local('Minhas principais habilidades', 'My main skills'),
  skillsIntro: local('Tecnologias e ferramentas que utilizo no dia a dia.', 'Technologies and tools I use day to day.'),
  skillsMore: local('Curiosidade, aprendizado contínuo e responsabilidade orientam a forma como desenvolvo cada projeto.', 'Curiosity, continuous learning, and responsibility guide how I build each project.'),
  learning: local('Em aprofundamento', 'Currently exploring'),
  tools: local('Tecnologias que utilizo', 'Technologies I use'),
  cta: local('Vamos construir algo incrível juntos?', 'Let’s build something great together'),
  ctaIntro: local('Estou aberto a novas oportunidades profissionais, parcerias e projetos. Vamos conversar sobre como posso contribuir?', 'I’m open to professional opportunities, partnerships, and projects. Let’s talk about how I can help.'),
  contact: local('Entrar em contato', 'Get in touch'),
  seeProjects: local('Ver projetos', 'View projects'),
  footerNote: local('Desenvolvido com propósito, qualidade e atenção aos detalhes.', 'Built with purpose, quality, and attention to detail.'),
  rights: local('Todos os direitos reservados.', 'All rights reserved.'),
  top: local('Voltar ao topo', 'Back to top'),
  loopControls: local('Use as setas para percorrer a lista. Pressione Espaço ou toque na faixa para alternar a pausa.', 'Use the arrow keys to browse. Press Space or tap the track to toggle pause.'),
}

export const pillars = [
  { title: local('Foco em resultado', 'Focus on results'), body: local('Desenvolvo soluções pensando nas necessidades reais de cada projeto.', 'I build solutions around the needs of each project.') },
  { title: local('Aprendizado contínuo', 'Continuous learning'), body: local('Busco aprimorar meus conhecimentos e minhas práticas de desenvolvimento.', 'I keep improving my skills and development practices.') },
  { title: local('Comprometimento', 'Commitment'), body: local('Valorizo responsabilidade, comunicação e atenção aos detalhes em cada entrega.', 'I value accountability, communication, and attention to detail in every delivery.') },
]

export const skillGroups = [
  { title: local('Front-end', 'Front end'), body: local('Interfaces modernas, responsivas e intuitivas.', 'Modern, responsive, easy-to-use interfaces.'), tools: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS'], learning: ['Next.js', 'Tailwind CSS'] },
  { title: local('Back-end', 'Back end'), body: local('Integrações, APIs e regras de negócio.', 'Integrations, APIs, and business logic.'), tools: ['APIs'], learning: ['Node.js', 'PostgreSQL'] },
  { title: local('Ferramentas e IA', 'Tools and AI'), body: local('Prototipagem, colaboração e apoio de IA na análise, implementação e revisão.', 'Prototyping, collaboration, and AI assistance for analysis, implementation, and review.'), tools: ['Codex', 'Claude Code', 'Git', 'Figma'], learning: ['Docker'] },
  { title: local('Outros', 'Other skills'), body: local('Conhecimentos que complementam o desenvolvimento web.', 'Skills that complement web development.'), tools: ['Python', 'Linux'], learning: ['C', 'WSL'] },
]

export const technologyIcons: Readonly<Record<string, string>> = {
  HTML: 'html5', CSS: 'css', JavaScript: 'javascript', TypeScript: 'typescript', React: 'react',
  'Next.js': 'nextdotjs', 'Node.js': 'nodedotjs', 'Tailwind CSS': 'tailwindcss', Python: 'python',
  C: 'c', PostgreSQL: 'postgresql', Git: 'git', GitHub: 'github', Docker: 'docker', Figma: 'figma',
}

export const indicators = [
  { title: local('4–5 anos', '4–5 years'), detail: local('de estudo e prática', 'of study and practice') },
  { title: local('Projetos', 'Projects'), detail: local('pessoais e freelances', 'personal and freelance') },
  { title: local('Aprendizado', 'Learning'), detail: local('contínuo', 'and continuous improvement') },
  { title: local('Dedicação', 'Dedication'), detail: local('e comprometimento', 'and commitment') },
]

export const serviceHighlights = [
  { slug: 'sites-institucionais', title: local('Desenvolvimento de websites', 'Website development'), detail: local('Sites responsivos que apresentam sua empresa e facilitam o contato.', 'Responsive sites that introduce your business and make it easy to get in touch.') },
  { slug: 'sistemas-personalizados', title: local('Sistemas web personalizados', 'Custom web systems'), detail: local('Aplicações e ferramentas adaptadas à rotina do seu negócio.', 'Applications and tools tailored to your day-to-day work.') },
  { slug: 'automacoes', title: local('Automação de atendimento', 'Customer support automation'), detail: local('Fluxos para organizar o atendimento e reduzir tarefas repetitivas.', 'Workflows that organize support and reduce repetitive tasks.') },
  { slug: 'agentes-ia', title: local('Inteligência artificial', 'Artificial intelligence'), detail: local('Assistentes para dúvidas frequentes e encaminhamento à equipe.', 'Assistants that answer common questions and route requests to your team.') },
]
