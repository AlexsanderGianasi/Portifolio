import { local } from './commercial'

export const homeContent = {
  role: local('Desenvolvedor Front-End | Soluções Web, IA e Automações', 'Front-End Developer | Web Solutions, AI, and Automation'),
  intro: local(
    'Desenvolvo sites responsivos e interfaces com JavaScript, TypeScript e React. Busco minha primeira vaga formal em desenvolvimento.',
    'I build responsive websites and interfaces with JavaScript, TypeScript, and React. I’m looking for my first formal software development role.',
  ),
  explore: local('Ver meus projetos', 'View my projects'),
  exploreWork: local('Explore meu trabalho', 'Explore my work'),
  exploreServices: local('Conhecer meus serviços', 'Explore my services'),
  servicesTitle: local('Soluções digitais para o seu próximo projeto.', 'Digital solutions for your next project.'),
  servicesIntro: local('Desenvolvimento web, sistemas e automações pensados para transformar necessidades em soluções funcionais.', 'Web development, systems, and automation tailored to real needs.'),
  allServices: local('Conhecer todos os serviços', 'Explore all services'),
  available: local('Disponível para novos desafios', 'Available for new opportunities'),
  portfolioIntro: local('Um site entregue a um cliente e duas demonstrações navegáveis, com detalhes sobre a solução e sua implementação.', 'A website delivered to a client and two interactive demos, with details on what each project does and how it was built.'),
  featuredProjects: local('Projetos em destaque', 'Featured projects'),
  projectCatalog: local('Catálogo de projetos', 'Project catalog'),
  aboutLead: local('Mais do que código,', 'More than code,'),
  aboutHighlight: local('solução.', 'solutions.'),
  aboutIntro: local(
    'Comecei a programar por curiosidade. Hoje estudo Engenharia de Software, desenvolvo projetos próprios e freelance e aprofundo meus conhecimentos em back-end. Meu primeiro site comercial foi para a HS Imãs.',
    'Curiosity got me into coding. I now study Software Engineering, build personal and freelance projects, and deepen my back-end skills. My first commercial website was for HS Imãs.',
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
  { title: local('Graduação', 'Degree in progress'), detail: local('em Engenharia de Software', 'Software Engineering') },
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
