import {
  Atom, Braces, CodeXml, Figma, FileCode2, GitBranch, Github, Layers3, PenTool, SquareCode,
} from 'lucide-react'

export type Locale = 'pt' | 'en'

export const links = {
  github: 'https://github.com/AlexsanderGianasi',
  linkedin: 'https://www.linkedin.com/in/alexsandergianasi/',
  instagram: 'https://www.instagram.com/alexziin_/',
  whatsapp: 'https://wa.me/5511949355910',
  email: 'alexsandergianase@gmail.com',
  resume: './assets/downloads/Alexsander_Gianasi_Curriculo.pdf',
} as const

export const portrait = { src: './assets/img/ft2.webp', width: 900, height: 1350 }
export const heroPortrait = { src: './assets/img/hero-cutout.webp', width: 848, height: 1060 }


export const technologies = [
  { name: 'HTML', icon: CodeXml }, { name: 'CSS', icon: Layers3 }, { name: 'JavaScript', icon: Braces },
  { name: 'TypeScript', icon: FileCode2 }, { name: 'React', icon: Atom }, { name: 'Python', icon: SquareCode },
  { name: 'Git', icon: GitBranch }, { name: 'GitHub', icon: Github }, { name: 'Figma', icon: Figma },
  { name: 'Photoshop', icon: PenTool }, { name: 'Illustrator', icon: PenTool },
]

export const copy = {
  pt: {
    skip: 'Pular para o conteúdo', navigation: 'Navegação principal', openMenu: 'Abrir menu', closeMenu: 'Fechar menu',
    nav: { home: 'Início', services: 'Serviços', portfolio: 'Projetos', skills: 'Competências', plans: 'Planos', about: 'Sobre', faq: 'Dúvidas', contact: 'Contato' },
    language: 'EN — Ver em inglês', download: 'Baixar currículo',
    available: 'Disponível para novos projetos', headline: 'Sites, interfaces', highlight: 'e automações.',
    intro: 'Desenvolvo sites responsivos, interfaces web e automações para simplificar tarefas do dia a dia.',
    explore: 'Explorar projetos', portrait: 'Retrato de Alexsander Gianasi',
    role: 'Desenvolvedor front-end',
    skillsTitle: 'O que eu faço', skillsIntro: 'Do desenho da interface ao código, desenvolvo projetos web para situações reais.',
    skills: [
      { title: 'Desenvolvimento web', detail: 'Crio sites e aplicações responsivas com React, TypeScript, JavaScript, HTML e CSS.' },
      { title: 'Design de interfaces', detail: 'Organizo conteúdo e desenho fluxos de navegação no Figma, com atenção à legibilidade e à acessibilidade.' },
      { title: 'Automação', detail: 'Desenvolvo fluxos para tarefas recorrentes, como organizar solicitações e simular reservas.' },
    ],
    tech: 'Tecnologias e ferramentas',
    servicesPageTitle: 'Desenvolvimento web e automação',
    servicesPageIntro: 'Compare serviços e planos e veja como funciona a contratação, da primeira conversa à entrega.',
    servicesTitle: 'Serviços avulsos', servicesIntro: 'Escolha o ponto de partida para o seu projeto. O orçamento final depende do escopo.',
    servicesLink: 'Ver serviços e planos',
    projectsTitle: 'Projetos em destaque', code: 'Ver código',
    processTitle: 'Meu processo de trabalho', processIntro: 'Da primeira conversa à entrega, com espaço para revisar cada etapa.',
    process: [
      { title: 'Entendimento', body: 'Conversamos sobre seu objetivo, público e a rotina que você quer melhorar.' },
      { title: 'Planejamento', body: 'Definimos o escopo, as entregas, o investimento e o prazo.' },
      { title: 'Desenvolvimento', body: 'Construo o projeto e compartilho versões para você revisar.' },
      { title: 'Entrega e suporte', body: 'Validamos e publicamos a solução conforme combinado, com o suporte contratado.' },
    ],
    aboutTitle: 'Sobre mim', aboutHeading: 'Desenvolvedor front-end e estudante de Engenharia de Software.',
    about: [
      'Descobri a programação durante a pandemia. Por um tempo, precisei me afastar para focar no trabalho, mas a vontade de voltar ficou comigo.',
      'Quando descobri que seria pai, retomei os estudos e comecei a graduação em Engenharia de Software. Desenvolver e vender meu primeiro projeto me mostrou que eu queria transformar ideias em experiências reais e funcionais.',
      'Hoje sigo me desenvolvendo como front-end, com foco em interfaces claras e responsivas. Estou aberto a projetos freelance e oportunidades em front-end e full stack.',
    ],
    faqTitle: 'Perguntas frequentes',
    faq: [
      { question: "Quanto custa desenvolver um site?", answer: "Os valores iniciais estão na seção de serviços. Escopo, conteúdo e integrações determinam o orçamento final." },
      { question: "Qual é o prazo de desenvolvimento?", answer: "O prazo é definido em proposta após avaliarmos as entregas e a disponibilidade dos materiais." },
      { question: "Como funciona a contratação?", answer: "Conversamos sobre o objetivo e preparo uma proposta com entregas, prazo e investimento." },
      { question: "O site funciona em celulares?", answer: "Sim. O layout é desenvolvido e testado para diferentes tamanhos de tela." },
      { question: "Posso solicitar alterações?", answer: "As revisões previstas são alinhadas na proposta. Mudanças de escopo recebem orçamento próprio." },
      { question: "Como funciona a hospedagem?", answer: "O projeto pode usar uma conta que você já possui. Custos de domínio e hospedagem são especificados na proposta." },
      { question: "Você oferece manutenção?", answer: "Sim. Podemos prever manutenção mensal ou combinar atualizações sob demanda." },
      { question: "Como funciona o atendimento com IA?", answer: "Mapeamos perguntas, limites e quando encaminhar para uma pessoa. A proposta depende de avaliação técnica." },
      { question: "Posso solicitar um sistema personalizado?", answer: "Sim. Primeiro avaliamos a rotina e as ferramentas envolvidas para definir a solução." },
      { question: "Posso contratar um modelo do portfólio?", answer: "Sim. Escolha um modelo e use o botão de projeto semelhante. A proposta considera as adaptações de marca, conteúdo e funcionalidades." },
      { question: "Você também considera vagas e parcerias?", answer: "Sim. Estou aberto a oportunidades em front-end e full stack, além de projetos freelance." },
    ],
    contactTitle: 'Tem um projeto em mente?', contactIntro: 'Conte o que você tem em mente ou compartilhe os detalhes de uma oportunidade profissional.',
    formDisclosure: 'Prefere usar o formulário?', footerNavigation: 'Navegação do rodapé',
    whatsapp: 'Conversar pelo WhatsApp', formTitle: 'Enviar uma mensagem', name: 'Nome', email: 'Seu e-mail', message: 'Mensagem',
    submit: 'Enviar mensagem', sending: 'Enviando mensagem…', sent: 'Mensagem enviada. Obrigado pelo contato!',
    error: 'O envio falhou. Tente novamente ou use o WhatsApp.', required: 'Preencha todos os campos com uma mensagem e um e-mail válido.',
    newTab: 'abre em nova aba',
  },
  en: {
    skip: 'Skip to content', navigation: 'Main navigation', openMenu: 'Open menu', closeMenu: 'Close menu',
    nav: { home: 'Home', services: 'Services', portfolio: 'Projects', skills: 'Skills', plans: 'Plans', about: 'About', faq: 'FAQ', contact: 'Contact' },
    language: 'PT — View in Portuguese', download: 'Download résumé',
    available: 'Available for new projects', headline: 'Websites, interfaces', highlight: 'and automation.',
    intro: 'I build responsive websites, web interfaces, and automations that simplify everyday tasks.',
    explore: 'Explore projects', portrait: 'Portrait of Alexsander Gianasi',
    role: 'Front-end developer',
    skillsTitle: 'What I do', skillsIntro: 'From interface design to code, I build web projects for real use cases.',
    skills: [
      { title: 'Web development', detail: 'I build responsive sites and apps with React, TypeScript, JavaScript, HTML, and CSS.' },
      { title: 'Interface design', detail: 'I organize content and design navigation flows in Figma with readability and accessibility in mind.' },
      { title: 'Automation', detail: 'I build workflows for recurring tasks, such as organizing requests and simulating bookings.' },
    ],
    tech: 'Technologies and tools',
    servicesPageTitle: 'Web development and automation',
    servicesPageIntro: 'Compare services and plans and see how a project works, from our first conversation to delivery.',
    servicesTitle: 'Individual services', servicesIntro: 'Choose a starting point for your project. The final quote depends on the scope.',
    servicesLink: 'View services and plans',
    projectsTitle: 'Featured projects', code: 'View source',
    processTitle: 'How a project works', processIntro: 'From our first conversation to delivery, with time to review each step.',
    process: [
      { title: 'Discovery', body: 'We discuss your goals, audience and the workflow you want to improve.' },
      { title: 'Planning', body: 'We agree on the scope, deliverables, budget and timeline.' },
      { title: 'Development', body: 'I build the project and share iterations for your review.' },
      { title: 'Delivery and support', body: 'We review and launch the solution as agreed, with the support included in the proposal.' },
    ],
    aboutTitle: 'About me', aboutHeading: 'Front-end developer and Software Engineering student.',
    about: [
      'I discovered programming during the pandemic. I took a break to focus on work, but I always wanted to return to it.',
      'When I found out I was going to be a father, I returned to studying and started a Software Engineering degree. Building and selling my first project showed me I wanted to turn ideas into real, functional experiences.',
      'Today I’m growing as a front-end developer, with a focus on clear, responsive interfaces. I’m open to freelance projects and front-end and full-stack opportunities.',
    ],
    faqTitle: 'Frequently asked questions',
    faq: [
      { question: "How much does a website cost?", answer: "Starting prices are listed in Services. Scope, content, and integrations determine the final quote." },
      { question: "How long does development take?", answer: "The timeline is defined in the proposal after reviewing deliverables and materials." },
      { question: "How do I hire you?", answer: "We discuss your goal and I prepare a proposal with deliverables, timing, and budget." },
      { question: "Does the website work on mobile?", answer: "Yes. The layout is built and tested for different screen sizes." },
      { question: "Can I request changes?", answer: "Planned revisions are agreed in the proposal. Scope changes get a separate quote." },
      { question: "How does hosting work?", answer: "We can use a hosting account you already have. Domain and hosting costs are specified in the proposal." },
      { question: "Do you offer maintenance?", answer: "Yes. We can agree on monthly maintenance or arrange updates as needed." },
      { question: "How does AI support work?", answer: "We map questions, limits, and when to hand off to a person. The proposal depends on technical review." },
      { question: "Can I request a custom system?", answer: "Yes. We first review your workflow and tools to define the solution." },
      { question: "Can I hire you to adapt a portfolio model?", answer: "Yes. Choose a model and use the similar project button. The proposal covers branding, content, and functionality." },
      { question: "Are you open to jobs and partnerships?", answer: "Yes. I’m open to front-end and full-stack roles as well as freelance projects." },
    ],
    contactTitle: 'Have a project in mind?', contactIntro: 'Tell me what you have in mind or share the details of a job opportunity.',
    formDisclosure: 'Prefer to use the form?', footerNavigation: 'Footer navigation',
    whatsapp: 'Chat on WhatsApp', formTitle: 'Send a message', name: 'Name', email: 'Your email', message: 'Message',
    submit: 'Send message', sending: 'Sending message…', sent: 'Message sent. Thanks for reaching out!',
    error: 'Your message could not be sent. Try again or use WhatsApp.', required: 'Fill in every field with a message and a valid email address.',
    newTab: 'opens in a new tab',
  },
} satisfies Record<Locale, Record<string, unknown>>

export type Copy = (typeof copy)[Locale]
