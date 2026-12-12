import { local } from './commercial'

type Localized = ReturnType<typeof local>

type ServiceGuide = {
  overview: Localized
  purpose: Localized
  example: Localized
  steps?: readonly Localized[]
  audience?: readonly Localized[]
  choose: Localized
  comparison?: { slug: string; note: Localized }
  scope: Localized
  benefits: readonly { title: Localized; body: Localized }[]
  faq: readonly { question: Localized; answer: Localized }[]
}

export const serviceGuides: Readonly<Partial<Record<string, ServiceGuide>>> = {
  'landing-pages': {
    overview: local('É uma página focada em uma oferta e em uma ação, como pedir um orçamento ou se inscrever.', 'It’s a page focused on one offer and one action, such as requesting a quote or signing up.'),
    purpose: local('Dá às pessoas que chegam de um anúncio ou de um link um caminho claro para conhecer a oferta e entrar em contato.', 'It gives people arriving from an ad or link a clear way to learn about the offer and get in touch.'),
    example: local('Uma escola de idiomas anuncia uma turma. O visitante lê sobre as aulas e encontra como pedir informações.', 'A language school advertises a class. Visitors learn about the lessons and find out how to ask for information.'),
    steps: [local('Acessar a oferta', 'Open the offer'), local('Entender a proposta', 'Read the details'), local('Pedir informações', 'Send an inquiry')],
    audience: [local('Prestadores de serviços', 'Service providers'), local('Negócios com campanhas', 'Businesses running campaigns')],
    choose: local('Escolha esta opção quando houver uma oferta ou ação principal bem definida.', 'Choose this option when you have a clearly defined offer or action.'),
    comparison: { slug: 'sites-institucionais', note: local('Uma landing page concentra a atenção em uma oferta. Um site institucional reúne a apresentação da empresa, seus serviços e os canais de contato.', 'A landing page focuses on one offer. A company website brings together the business profile, services, and contact channels.') },
    scope: local('O canal de contato, como WhatsApp ou formulário, e eventuais integrações devem constar na proposta.', 'The contact channel, such as WhatsApp or a form, and any integrations need to be specified in the quote.'),
    benefits: [
      { title: local('Uma ação fácil de encontrar', 'A clear next step'), body: local('A página aproxima a informação sobre a oferta do canal de contato, facilitando o próximo passo de quem se interessar.', 'The page places offer details near the contact channel, making the next step easy to find.') },
      { title: local('Um endereço para divulgar', 'One link to share'), body: local('Você pode usar o mesmo endereço em uma campanha, em uma publicação ou em uma mensagem.', 'You can share the same link in a campaign, a post, or a message.') },
    ],
    faq: [
      { question: local('Posso usar a página em anúncios?', 'Can I use the page in ads?'), answer: local('Sim. Ela pode ser o destino do anúncio. A gestão da campanha e a medição de resultados dependem do escopo acordado.', 'Yes. It can serve as the ad destination. Campaign management and measurement depend on the agreed scope.') },
      { question: local('Ela pode abrir uma conversa no WhatsApp?', 'Can it open a WhatsApp conversation?'), answer: local('O WhatsApp pode ser solicitado como destino do botão. O canal e as integrações são confirmados na proposta.', 'You can request WhatsApp as the button destination. The channel and any integrations are confirmed in the quote.') },
      { question: local('Posso divulgar mais de um serviço?', 'Can I promote more than one service?'), answer: local('Ofertas complementares podem acompanhar um objetivo comum. Para apresentar várias áreas da empresa, avalie um site institucional.', 'Complementary offers can support one shared goal. A company website may suit several areas of the business better.') },
    ],
  },
  'sites-institucionais': {
    overview: local('É o endereço da empresa na internet, com informações sobre o negócio, seus produtos ou serviços e formas de contato.', 'It’s the business’s home on the web, with information about the company, its products or services, and how to get in touch.'),
    purpose: local('Ajuda quem recebeu uma indicação ou encontrou a empresa em uma busca a entender o que ela oferece.', 'It helps people who received a referral or found the company in search understand what it offers.'),
    example: local('Uma compradora recebe a indicação de um fornecedor. Pelo site, consulta os serviços e encontra o canal para conversar com a empresa.', 'A buyer receives a supplier referral. On the website, she checks the services and finds the right contact channel.'),
    audience: [local('Empresas de serviços', 'Service businesses'), local('Fornecedores e comércios', 'Suppliers and retailers')],
    choose: local('Faz sentido quando as pessoas precisam conhecer a empresa e explorar mais de uma área antes do contato.', 'Choose it when people need to learn about the business and explore several areas before getting in touch.'),
    comparison: { slug: 'landing-pages', note: local('O site institucional atende a várias intenções de visita. Para uma campanha com uma única oferta, considere uma landing page.', 'A company website supports several visitor goals. For a campaign with one offer, consider a landing page.') },
    scope: local('Páginas, materiais, canais de contato, hospedagem e forma de atualização são definidos na proposta.', 'Pages, content, contact channels, hosting, and the update process are defined in the quote.'),
    benefits: [
      { title: local('Informações em um só lugar', 'Information in one place'), body: local('O cliente pode consultar o que sua empresa faz antes de marcar uma conversa ou pedir um orçamento.', 'Customers can check what your company does before scheduling a call or asking for a quote.') },
      { title: local('Contato com mais contexto', 'Better-informed inquiries'), body: local('Quem chega pelo site pode citar o produto ou serviço que leu, facilitando o início do atendimento.', 'People can refer to the product or service they read about, making the conversation easier to start.') },
    ],
    faq: [
      { question: local('Como o site fica no celular?', 'How does the website look on phones?'), answer: local('A HS Imãs é um exemplo de interface responsiva. A organização e o conteúdo da sua versão são definidos na proposta.', 'HS Imãs is an example of a responsive interface. The layout and content of your version are defined in the quote.') },
      { question: local('Preciso ter domínio antes do orçamento?', 'Do I need a domain before requesting a quote?'), answer: local('Informe se já tem um domínio. Registro, renovação e hospedagem precisam ser definidos na proposta.', 'Let me know if you already have one. Registration, renewal, and hosting need to be defined in the quote.') },
      { question: local('Como acrescento serviços depois?', 'How do I add services later?'), answer: local('A forma de atualização depende do que for contratado. Informe com que frequência pretende mudar o conteúdo para definir a solução adequada.', 'The update process depends on the scope. Share how often you expect to change the content so the right approach can be agreed.') },
    ],
  },
  'catalogos-digitais': {
    overview: local('É uma vitrine organizada por categorias para que clientes encontrem e comparem produtos ou serviços.', 'It’s a showcase organized by category so customers can find and compare products or services.'),
    purpose: local('Reúne em um endereço as informações que você costuma enviar separadamente, como fotos e descrições.', 'It gives you one address for information you might otherwise send separately, such as photos and descriptions.'),
    example: local('Uma loja de móveis compartilha o catálogo. O cliente consulta uma categoria e entra em contato citando o modelo que gostou.', 'A furniture shop shares its catalog. A customer browses a category and asks about a specific model.'),
    audience: [local('Lojas e distribuidores', 'Retailers and distributors'), local('Negócios que vendem sob consulta', 'Businesses that sell by inquiry')],
    choose: local('Use um catálogo quando a pessoa precisa consultar opções e conversar com a empresa antes de fechar.', 'Use a catalog when customers should browse their options and talk to the business before buying.'),
    comparison: { slug: 'lojas-virtuais', note: local('O catálogo ajuda a consultar e comparar. A loja virtual também prevê etapas de compra ou pedido, conforme a proposta.', 'A catalog supports browsing and comparison. An online store also provides a purchase or ordering flow, depending on the quote.') },
    scope: local('Quantidade de itens, cadastro, exibição de preços e responsabilidade pelas atualizações são definidos na proposta.', 'Item count, product setup, price display, and responsibility for updates are defined in the quote.'),
    benefits: [
      { title: local('Menos informação espalhada', 'Less scattered information'), body: local('Um link reúne fotos e descrições, e o atendimento pode partir de perguntas mais específicas sobre os itens.', 'One link collects photos and descriptions, and inquiries can start with more specific questions.') },
      { title: local('Comparação mais fácil', 'Easier comparison'), body: local('As categorias ajudam a pessoa a localizar alternativas sem percorrer uma conversa inteira em busca de imagens.', 'Categories help people find alternatives without searching an entire chat for images.') },
    ],
    faq: [
      { question: local('Preciso mostrar os preços?', 'Do I have to show prices?'), answer: local('Informe se prefere exibir preços ou receber consultas. A forma de apresentar os itens será combinada na proposta.', 'Tell me whether you prefer to show prices or receive inquiries. The quote will specify how items are presented.') },
      { question: local('Quem atualiza os produtos?', 'Who updates the products?'), answer: local('A responsabilidade pelas atualizações e a necessidade de um painel precisam ser definidas no escopo.', 'Responsibility for updates and any need for an admin panel must be defined in the scope.') },
    ],
  },
  portfolios: {
    overview: local('É um site para apresentar seus trabalhos, contar sua trajetória e reunir seus canais de contato.', 'It’s a website for showcasing work, telling your story, and bringing your contact channels together.'),
    purpose: local('Ajuda recrutadores e clientes a entenderem sua atuação por meio de exemplos que podem consultar por conta própria.', 'It helps recruiters and customers understand what you do through examples they can explore on their own.'),
    example: local('Uma fotógrafa envia um link com trabalhos selecionados e uma forma de contato quando recebe um pedido de orçamento.', 'A photographer shares a link with selected work and contact information after receiving a quote inquiry.'),
    audience: [local('Profissionais independentes', 'Independent professionals'), local('Pessoas buscando oportunidades', 'People exploring opportunities')],
    choose: local('É indicado quando o seu trabalho e as competências que ele demonstra são o centro da apresentação.', 'Choose it when your work and the skills it demonstrates are the main focus.'),
    comparison: { slug: 'sites-institucionais', note: local('O portfólio destaca trabalhos e trajetória. O site institucional apresenta uma empresa e suas áreas de atuação.', 'A portfolio highlights work and professional background. A company website presents a business and the areas it serves.') },
    scope: local('Quantidade de trabalhos, tratamento de imagens e forma de publicação dependem dos materiais e do orçamento.', 'Project count, image preparation, and publication depend on the materials and quote.'),
    benefits: [
      { title: local('Competências com exemplos', 'Skills backed by examples'), body: local('Explicar o que você fez em cada trabalho ajuda o visitante a entender seu papel e o tipo de projeto que pode propor.', 'Explaining your role in each project helps visitors understand what work they might approach you about.') },
      { title: local('Uma referência para compartilhar', 'A link to share'), body: local('Um endereço pode acompanhar o currículo, o perfil profissional ou a resposta a um potencial cliente.', 'One link can accompany a résumé, a profile, or a reply to a prospective customer.') },
    ],
    faq: [
      { question: local('Posso incluir trabalhos de estudo?', 'Can I include study projects?'), answer: local('Sim, desde que sejam apresentados com o contexto correto e que você tenha autorização para divulgar o material.', 'Yes, provided they are labeled accurately and you have permission to share the material.') },
      { question: local('Posso mostrar meu currículo?', 'Can I show my résumé?'), answer: local('Informe se quer vinculá-lo e quais dados deseja divulgar. Os materiais e links são definidos no escopo.', 'Let me know if you want to link it and which information you want public. Materials and links are agreed in the scope.') },
    ],
  },
  'lojas-virtuais': {
    overview: local('É uma vitrine com produtos, variações e um caminho para concluir uma compra ou enviar um pedido.', 'It’s a storefront with products, variants, and a way to complete a purchase or place an order.'),
    purpose: local('Organiza a escolha do produto e indica o que o cliente precisa fazer para seguir com o pedido.', 'It organizes product selection and shows customers how to proceed with an order.'),
    example: local('Uma papelaria exibe cadernos por tamanho. O cliente escolhe a variação e segue pelo fluxo de pedido combinado com a loja.', 'A stationery shop displays notebooks by size. A customer selects a variant and follows the ordering flow agreed with the shop.'),
    steps: [local('Consultar produtos', 'Browse products'), local('Escolher uma variação', 'Choose a variant'), local('Seguir com o pedido', 'Proceed with the order')],
    audience: [local('Lojas e marcas de produtos', 'Retailers and product brands')],
    choose: local('Faz sentido quando você quer organizar etapas de compra ou pedido no próprio site.', 'Choose it when the site needs to support steps in buying or ordering.'),
    comparison: { slug: 'catalogos-digitais', note: local('Se o cliente precisa apenas conhecer opções e consultar sua equipe, um catálogo digital pode atender. A loja prevê um fluxo de pedido.', 'If customers only need to browse and talk to your team, a digital catalog may suffice. A store supports an ordering flow.') },
    scope: local('Pagamentos, estoque, frete e integrações têm escopo e custos a confirmar na proposta.', 'Payments, inventory, shipping, and integrations require scope and cost confirmation in the quote.'),
    benefits: [
      { title: local('Escolha com contexto', 'Better-informed choices'), body: local('O cliente pode conferir as opções de um produto e decidir qual variação atende à sua necessidade.', 'Customers can compare product options and decide which variant suits them.') },
      { title: local('Um processo de pedido definido', 'A defined ordering process'), body: local('A loja pode orientar o cliente sobre a próxima etapa, de acordo com a operação que você pratica.', 'The storefront can guide the customer to the next step based on how your business handles orders.') },
    ],
    faq: [
      { question: local('Pagamento online está incluso?', 'Is online payment included?'), answer: local('A oferta cadastrada prevê uma vitrine e um fluxo de compra. Meios de pagamento, taxas e integrações precisam de confirmação na proposta.', 'The current offer covers a storefront and buying flow. Payment methods, fees, and integrations need to be confirmed in the quote.') },
      { question: local('É possível integrar frete e estoque?', 'Can shipping and inventory be integrated?'), answer: local('Informe as ferramentas que usa. A viabilidade e os custos dependem das integrações necessárias.', 'Share the tools you use. Feasibility and costs depend on which integrations are needed.') },
    ],
  },
  manutencao: {
    overview: local('É o acompanhamento de um site publicado para planejar ajustes e atualizações ao longo do tempo.', 'It’s ongoing care for a published website so adjustments and updates can be planned over time.'),
    purpose: local('Oferece um caminho para revisar conteúdos, corrigir problemas ou planejar mudanças dentro do escopo acordado.', 'It gives you a way to review content, address issues, or plan changes within the agreed scope.'),
    example: local('Uma empresa muda o horário de atendimento. Ela reúne o novo horário e os locais em que ele aparece para pedir a atualização.', 'A company changes its opening hours. It collects the new hours and the places they appear so it can request an update.'),
    audience: [local('Negócios com site publicado', 'Businesses with a live website')],
    choose: local('Escolha manutenção quando o site existente atende ao negócio e você precisa cuidar das atualizações após a publicação.', 'Choose maintenance when your existing website meets your needs and you want help with updates after launch.'),
    comparison: { slug: 'sites-institucionais', note: local('Manutenção cuida do site existente. Se a empresa precisa de um novo site ou de uma mudança de estrutura, avalie o desenvolvimento de um site institucional.', 'Maintenance cares for an existing site. If the business needs a new site or different structure, consider a company website project.') },
    scope: local('O valor inicial é mensal. Frequência, limites de atendimento, revisões e suporte dependem do plano acordado.', 'The starting price is monthly. Frequency, request limits, revisions, and support depend on the agreed plan.'),
    benefits: [
      { title: local('Conteúdo alinhado à operação', 'Information that reflects the business'), body: local('Atualizações ajudam o público a encontrar informações que acompanham as mudanças da empresa.', 'Updates help visitors find information that reflects changes in the business.') },
      { title: local('Mudanças planejadas', 'Planned changes'), body: local('Definir quais ajustes entram no plano ajuda a priorizar pedidos e a avaliar mudanças maiores separadamente.', 'Agreeing on which changes are covered helps prioritize requests and evaluate larger changes separately.') },
    ],
    faq: [
      { question: local('Posso contratar para um site já existente?', 'Can I request maintenance for an existing site?'), answer: local('Envie o endereço do site para avaliar a tecnologia, as permissões de acesso e quais ajustes podem entrar no escopo.', 'Send the website address so the technology, access permissions, and suitable changes can be assessed.') },
      { question: local('Correções urgentes têm prazo fixo?', 'Is there a fixed response time for urgent fixes?'), answer: local('Prazo, prioridade e canais de suporte dependem do plano. Confirme essas condições na proposta.', 'Response time, priority, and support channels depend on the plan. Confirm them in the quote.') },
    ],
  },
  agendamento: {
    overview: local('É uma solução para apresentar horários disponíveis por serviço e profissional.', 'It’s a way to show available times by service and team member.'),
    purpose: local('Organiza a primeira etapa da marcação para que a pessoa consulte opções de horário antes de conversar com a equipe.', 'It organizes the first booking step so people can see available options before speaking to the team.'),
    example: local('Um estúdio oferece sessões com profissionais diferentes. O cliente escolhe o serviço e consulta os horários daquele profissional.', 'A studio offers sessions with different staff members. A customer chooses the service and checks that person’s availability.'),
    steps: [local('Escolher o serviço', 'Choose a service'), local('Consultar horários', 'Check availability'), local('Seguir a forma de marcação combinada', 'Follow the agreed booking process')],
    audience: [local('Estúdios e consultórios', 'Studios and practices'), local('Equipes com atendimento por horário', 'Appointment-based teams')],
    choose: local('Considere esta solução quando organizar disponibilidade e marcações é o principal problema.', 'Consider it when organizing availability and appointments is the main issue.'),
    comparison: { slug: 'agentes-ia', note: local('O agendamento organiza horários. Um agente de IA atende dúvidas e pode encaminhar solicitações, conforme o escopo.', 'Booking organizes time slots. An AI agent answers questions and can route requests according to the scope.') },
    scope: local('Confirmação, cancelamento, lembretes e integração com calendários dependem da proposta.', 'Confirmation, cancellations, reminders, and calendar integration depend on the quote.'),
    benefits: [
      { title: local('Horários antes da conversa', 'Availability before a conversation'), body: local('Consultar as opções com antecedência pode reduzir a troca de mensagens só para encontrar um horário.', 'Checking options up front can reduce the back-and-forth needed to pick a time.') },
      { title: local('Disponibilidade por atendimento', 'Availability by service'), body: local('Separar serviços e profissionais ajuda o cliente a encontrar as opções relacionadas à sua necessidade.', 'Separating services and staff helps customers see which options meet their needs.') },
    ],
    faq: [
      { question: local('Posso usar minha agenda atual?', 'Can I use my existing calendar?'), answer: local('Informe a ferramenta de agenda. A sincronização depende de viabilidade e do escopo contratado.', 'Tell me which calendar you use. Synchronization depends on feasibility and the agreed scope.') },
      { question: local('A marcação será confirmada automaticamente?', 'Will bookings be confirmed automatically?'), answer: local('O fluxo de confirmação precisa ser definido no orçamento. Explique se sua equipe prefere aprovar horários antes de confirmar.', 'Confirmation must be defined in the quote. Tell me if your team prefers to approve appointments first.') },
    ],
  },
  'sistemas-personalizados': {
    overview: local('É uma ferramenta construída em torno de dados e etapas de trabalho da sua empresa.', 'It’s a tool built around your company’s data and workflow steps.'),
    purpose: local('Faz sentido quando as informações estão dispersas e a equipe precisa acompanhar as mesmas etapas de forma organizada.', 'It helps when information is scattered and the team needs an organized way to follow the same process.'),
    example: local('Uma equipe recebe pedidos em mensagens e acompanha o andamento em planilhas. Ela pode propor um sistema que reúna pedidos e estados de acompanhamento.', 'A team receives requests in chats and tracks progress in spreadsheets. It can explore a system that brings requests and their statuses together.'),
    audience: [local('Equipes com processos próprios', 'Teams with tailored processes'), local('Negócios com dados espalhados', 'Businesses with scattered information')],
    choose: local('Considere um sistema quando a equipe precisa registrar, consultar e acompanhar o trabalho em uma interface própria.', 'Consider a system when the team needs its own interface to record, browse, and track work.'),
    comparison: { slug: 'automacoes', note: local('Uma automação conecta etapas em ferramentas existentes. Um sistema personalizado reúne dados e rotinas em uma interface própria.', 'Automation connects steps across existing tools. A custom system brings data and workflows into a dedicated interface.') },
    scope: local('Telas, perfis de acesso, dados e integrações são orçados conforme o processo avaliado.', 'Screens, access roles, data, and integrations are quoted based on the process under review.'),
    benefits: [
      { title: local('Acompanhamento centralizado', 'Centralized tracking'), body: local('Ter as etapas registradas em um lugar facilita identificar o que ainda precisa de atenção.', 'Documenting steps in one place makes it easier to see what still needs attention.') },
      { title: local('Uma ferramenta adequada ao processo', 'A tool shaped by the process'), body: local('O trabalho pode ser organizado a partir das etapas que a equipe já usa e quer melhorar.', 'Work can be organized around the steps the team already uses and wants to improve.') },
    ],
    faq: [
      { question: local('Posso aproveitar dados que já tenho?', 'Can I reuse my existing data?'), answer: local('A migração depende do formato, da qualidade e das permissões dos dados. Ela precisa ser avaliada e orçada.', 'Migration depends on data format, quality, and permissions. It needs to be assessed and quoted.') },
      { question: local('Como o preço é definido?', 'How is the price determined?'), answer: local('O orçamento parte do processo a ser atendido, das telas necessárias e das integrações que forem confirmadas.', 'The quote is based on the process, required screens, and any confirmed integrations.') },
    ],
  },
  automacoes: {
    overview: local('É a conexão entre ferramentas para que uma tarefa repetitiva siga regras combinadas.', 'It connects tools so a repetitive task can follow agreed rules.'),
    purpose: local('Pode reduzir etapas manuais, como copiar informações de um canal para o próximo.', 'It can reduce manual steps, such as copying information from one channel to another.'),
    example: local('Um negócio recebe solicitações em um formulário. Em um fluxo possível, cada envio encaminha os dados necessários à ferramenta que a equipe usa.', 'A business receives requests in a form. One possible workflow sends the necessary information to the tool the team uses.'),
    steps: [local('Receber uma solicitação', 'Receive a request'), local('Aplicar uma regra', 'Apply a rule'), local('Encaminhar as informações', 'Pass on the information')],
    audience: [local('Equipes com tarefas repetitivas', 'Teams with recurring tasks'), local('Negócios que usam várias ferramentas', 'Businesses using several tools')],
    choose: local('É indicada quando o processo já é conhecido e algumas etapas poderiam acontecer automaticamente.', 'It fits when the process is already understood and some steps could happen automatically.'),
    comparison: { slug: 'agentes-ia', note: local('A automação segue regras para movimentar dados ou executar tarefas. Um agente de IA ajuda a interpretar perguntas e orientar o atendimento.', 'Automation follows rules to move data or perform tasks. An AI agent helps interpret questions and guide support.') },
    scope: local('Permissões, integração com cada ferramenta, limites de uso e custos de terceiros precisam de validação.', 'Permissions, individual integrations, usage limits, and third-party fees require validation.'),
    benefits: [
      { title: local('Menos repetição manual', 'Less manual repetition'), body: local('Quando a integração é possível, a equipe pode evitar copiar os mesmos campos em cada etapa.', 'When an integration is possible, the team can avoid copying the same fields at each step.') },
      { title: local('Regras claras para cada etapa', 'Clear rules for each step'), body: local('Definir de onde vêm os dados e para onde vão ajuda a organizar o processo e a identificar exceções.', 'Defining where data comes from and where it goes helps organize the process and identify exceptions.') },
    ],
    faq: [
      { question: local('Funciona com qualquer ferramenta?', 'Will it work with any tool?'), answer: local('Depende dos recursos de integração e das permissões disponíveis em cada ferramenta. A viabilidade é avaliada antes da contratação.', 'It depends on the integration options and permissions available in each tool. Feasibility is assessed before work is agreed.') },
      { question: local('E quando a solicitação foge da regra?', 'What happens when a request falls outside the rules?'), answer: local('Defina junto com o fluxo quais exceções a equipe precisa revisar e quais caminhos devem ficar previstos na proposta.', 'Decide which exceptions your team needs to review and which paths should be specified in the quote.') },
    ],
  },
  'agentes-ia': {
    overview: local('É um assistente digital que usa informações do negócio para responder perguntas recorrentes e encaminhar casos à equipe.', 'It’s a digital assistant that uses business information to answer common questions and hand cases over to the team.'),
    purpose: local('Ajuda a separar as dúvidas mais simples de situações que precisam de avaliação humana.', 'It helps separate simple inquiries from situations that need human review.'),
    example: local('Uma pessoa pergunta o horário da loja. O agente consulta a informação fornecida pela empresa. Se a questão exigir uma decisão, o caso pode seguir para a equipe.', 'Someone asks about store hours. The agent refers to the information supplied by the business. If a decision is needed, it can hand the case over.'),
    steps: [local('Receber a pergunta', 'Receive the question'), local('Consultar as informações fornecidas', 'Refer to the provided information'), local('Responder ou encaminhar', 'Answer or hand off')],
    audience: [local('Negócios com dúvidas recorrentes', 'Businesses with recurring inquiries'), local('Equipes de atendimento', 'Customer support teams')],
    choose: local('Considere esta solução quando muitas pessoas fazem perguntas parecidas e já existem respostas confiáveis para orientá-las.', 'Consider it when many people ask similar questions and reliable answers already exist.'),
    comparison: { slug: 'automacoes', note: local('Se a tarefa é apenas mover dados ou seguir uma regra fixa, uma automação pode atender. O agente ajuda quando o ponto de partida é uma pergunta em linguagem natural.', 'If the task only moves data or follows a fixed rule, automation may suffice. An agent helps when the starting point is a natural-language question.') },
    scope: local('Canal, conteúdo de referência, horário de operação, infraestrutura e custos recorrentes são avaliados na proposta.', 'Channel, reference material, operating hours, infrastructure, and recurring costs are assessed in the quote.'),
    benefits: [
      { title: local('Mais atenção para os casos complexos', 'More attention for complex cases'), body: local('Respostas a perguntas recorrentes permitem que a equipe concentre atenção nos casos que exigem avaliação humana.', 'Answers to recurring questions can help the team focus on cases that need human judgment.') },
      { title: local('Respostas com base nas suas informações', 'Answers based on your information'), body: local('O atendimento pode usar informações revisadas pela empresa, como horários e orientações de contato.', 'The assistant can use business-reviewed information, such as hours and contact instructions.') },
    ],
    faq: [
      { question: local('O agente pode encaminhar o atendimento?', 'Can the agent hand a conversation over?'), answer: local('O encaminhamento faz parte da solução cadastrada. O canal, os responsáveis e as regras ficam definidos na proposta.', 'Handoff is part of the listed offer. The quote defines the channel, the people responsible, and the rules.') },
      { question: local('Preciso manter o computador ligado?', 'Do I need to keep my computer running?'), answer: local('Isso depende da infraestrutura escolhida. A forma de execução e os custos de operação precisam ser confirmados.', 'That depends on the infrastructure. How it runs and the operating costs must be confirmed.') },
      { question: local('Há custos recorrentes?', 'Are there recurring costs?'), answer: local('Custos de plataforma, mensagens ou uso de IA dependem da configuração e do volume. A proposta deve detalhar esses itens.', 'Platform, messaging, or AI usage fees depend on setup and volume. The quote should specify those items.') },
    ],
  },
  odontoflow: {
    overview: local('É uma proposta de site para clínicas odontológicas, com uma demonstração do fluxo de agendamento.', 'It’s a clinic website concept with a demonstration of the appointment-booking flow.'),
    purpose: local('Reúne informações sobre tratamentos e dúvidas comuns e mostra como o paciente encontraria o caminho para agendar.', 'It brings treatments and common questions together and shows how patients could find the booking flow.'),
    example: local('Na demonstração, a pessoa consulta um tratamento, escolhe um horário de exemplo e vê uma confirmação simulada na tela.', 'In the demo, someone reads about a treatment, chooses a sample time, and sees a simulated confirmation on screen.'),
    choose: local('É indicado quando a clínica precisa apresentar tratamentos e quer avaliar um caminho de agendamento no site.', 'Choose it when a clinic needs to present treatments and wants to evaluate a website booking flow.'),
    comparison: { slug: 'agendamento', note: local('OdontoFlow combina a apresentação da clínica com um fluxo demonstrativo. Se a prioridade é organizar horários, explore Sistemas de Agendamento.', 'OdontoFlow combines clinic presentation with a demo flow. If organizing availability is the priority, explore Booking Systems.') },
    scope: local('A demonstração usa horários de exemplo. Agenda real, atendimento no WhatsApp, confirmações e lembretes precisam ser confirmados no orçamento.', 'The demo uses sample time slots. Live calendars, WhatsApp support, confirmations, and reminders must be confirmed in the quote.'),
    benefits: [
      { title: local('Informação antes da consulta', 'Information before the appointment'), body: local('O site dá ao paciente um lugar para consultar tratamentos e respostas comuns antes de procurar a recepção.', 'The website gives patients somewhere to learn about treatments and common questions before contacting reception.') },
      { title: local('Um fluxo que pode ser avaliado', 'A flow you can evaluate'), body: local('A demonstração ajuda a clínica a avaliar a experiência antes de definir como a marcação real deve funcionar.', 'The demo lets the clinic evaluate the experience before deciding how real bookings should work.') },
    ],
    faq: [
      { question: local('A demonstração marca consultas reais?', 'Does the demo book real appointments?'), answer: local('A seleção usa horários de exemplo e a confirmação acontece apenas na tela. Nenhuma consulta real é criada pela demonstração.', 'The demo uses sample times and only displays confirmation on screen. It does not create real appointments.') },
      { question: local('O atendimento pelo WhatsApp faz parte da oferta?', 'Is WhatsApp support part of the offer?'), answer: local('A oferta atual descreve o site e a demonstração. Atendimento pelo WhatsApp, automação e integrações precisam ser confirmados na proposta.', 'The current offer covers the website and demo. WhatsApp support, automation, and integrations must be confirmed in the quote.') },
    ],
  },
}
