export const clinic = {
  name: 'OdontoFlow',
  brand: { name: 'OdontoFlow', specialty: 'Clínica odontológica', logo: '../../demo-media/odontoflow/favicon.svg' },
  description: 'Conheça a OdontoFlow, explore os tratamentos odontológicos e experimente o agendamento de uma avaliação.',
  colors: { background: '#F7FBFF', surface: '#EAF5FC', ink: '#0B2540', action: '#006BB7', accent: '#0076C9' },
  hero: {
    title: 'Cuidado com seu sorriso,', highlight: 'no seu tempo.',
    description: 'Um atendimento acolhedor para ouvir você, esclarecer suas dúvidas e orientar cada passo do cuidado com seu sorriso.',
    image: {
      src: '../../demo-media/odontoflow/consultorio-1280.webp',
      srcSet: '../../demo-media/odontoflow/consultorio-640.webp 640w, ../../demo-media/odontoflow/consultorio-1280.webp 1280w',
      width: 1280, height: 853, alt: 'Consultório claro com cadeira odontológica azul e luz natural',
      source: 'Imagem ilustrativa gerada com ImageGen para esta demonstração.',
    },
  },
  about: {
    title: 'Conheça a clínica',
    description: 'Na OdontoFlow, a conversa é parte do cuidado. A primeira visita é uma oportunidade para contar o que trouxe você até aqui, fazer perguntas e conhecer as opções com calma.',
    image: {
      src: '../../demo-media/odontoflow/recepcao.webp', width: 380, height: 252,
      alt: 'Recepção odontológica com poltronas azuis e iluminação natural',
      source: 'Imagem ilustrativa gerada com ImageGen para a demonstração Odonto Prime deste portfólio.',
    },
  },
  treatments: [
    { id: 'prevencao', title: 'Avaliação e prevenção', summary: 'Um primeiro olhar para a sua saúde bucal.', detail: 'Na avaliação, a equipe escuta suas dúvidas e examina sua saúde bucal para conversar sobre cuidados de rotina.' },
    { id: 'ortodontia', title: 'Ortodontia', summary: 'Cuidado com o alinhamento dos dentes e a mordida.', detail: 'A avaliação ajuda a entender a posição dos dentes e a mordida. As opções são discutidas de acordo com cada caso.' },
    { id: 'clareamento', title: 'Clareamento', summary: 'Orientação sobre opções de clareamento dental.', detail: 'A equipe avalia a saúde dos dentes e das gengivas e conversa sobre as opções indicadas e os cuidados envolvidos.' },
    { id: 'implantes', title: 'Implantes', summary: 'Avaliação para a reposição de dentes ausentes.', detail: 'A conversa inicial é o momento de tirar dúvidas e entender quais exames ou avaliações podem ser necessários.' },
  ],
  treatmentsIntro: 'Conheça as áreas de cuidado e saiba o que conversar na avaliação.',
  visit: [
    { title: 'Escolha um horário', description: 'Encontre um dia que caiba na sua rotina.' },
    { title: 'Converse com a equipe', description: 'Conte o que trouxe você até aqui e tire suas dúvidas.' },
    { title: 'Entenda as opções de cuidado', description: 'Converse sobre os próximos passos com tranquilidade.' },
  ],
  faq: [
    { question: 'Como funciona a primeira avaliação?', answer: 'A visita começa com uma conversa sobre o motivo da consulta e seu histórico de saúde. A equipe faz a avaliação e explica quais podem ser os próximos passos.' },
    { question: 'Preciso levar algo para a primeira visita?', answer: 'Se tiver exames odontológicos recentes ou uma lista dos medicamentos que usa, leve essas informações. Elas ajudam a orientar a conversa.' },
    { question: 'Posso agendar mesmo sem saber qual tratamento preciso?', answer: 'Sim. A avaliação é o primeiro passo para esclarecer dúvidas e conversar sobre as opções adequadas ao seu caso.' },
    { question: 'O agendamento da demonstração confirma uma consulta?', answer: 'O agendamento aqui é uma simulação. Em uma clínica com atendimento configurado, a equipe informa como confirmar, alterar ou cancelar um horário.' },
  ],
  faqIntro: 'O que saber antes de marcar a sua avaliação.',
  booking: {
    days: [
      { label: 'Terça-feira', times: ['09:00', '10:30', '15:00'] },
      { label: 'Quarta-feira', times: ['08:30', '13:30', '16:00'] },
      { label: 'Sexta-feira', times: ['09:30', '14:00', '17:00'] },
    ],
    example: 'Escolha entre os dias e horários de exemplo.',
    success: 'Simulação concluída. Nenhuma consulta foi marcada.',
  },
  contact: { hours: '', address: '', whatsapp: '' },
  closing: { title: 'Vamos conversar sobre seu sorriso?', description: 'Escolha um dia para conhecer como funciona a primeira avaliação.' },
  labels: {
    book: 'Agendar avaliação', treatments: 'Conhecer tratamentos', clinic: 'A clínica', questions: 'Dúvidas',
    demo: 'Demonstração por OdontoFlow', image: 'Imagem ilustrativa', visit: 'Sua primeira visita',
  },
}

export function clinicWhatsApp(number: string) {
  const digits = number.replace(/[\s()+-]/g, '')
  return /^[1-9]\d{9,14}$/.test(digits) ? `https://wa.me/${digits}` : null
}
