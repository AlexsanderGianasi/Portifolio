# Avaliação comercial

Jornadas simuladas, usando navegação, conferência editorial e respostas de formulário interceptadas. As contagens partem da página indicada e consideram cliques, toques ou teclado. O catálogo mantém dois caminhos a partir de um card. A ação de orçamento segue para o formulário em uma ativação. A leitura do guia pelo diálogo acrescenta uma ativação.

| Perfil | Caminho | Informação disponível e atrito |
| --- | --- | --- |
| Empresário | Home → Serviços → catálogo → detalhes → orçamento interno. Quatro ativações. | Contexto, público, escopo e proposta. Os custos dependem da proposta e podem incluir fornecedores. |
| Cliente interessado em site | Catálogo → Landing Pages, Institucional, Catálogo, Portfólio ou Loja → detalhe → orçamento. Duas ativações a partir de um card aberto na tela. | Cada oferta explica o uso e o preço inicial. O catálogo completo exige expandir quando o item estiver além da primeira lista. |
| Clínica odontológica | Serviços → Agendamento ou OdontoFlow → detalhe → demo ou contato. Três ativações a partir do Hero. | A demo mostra o fluxo de horário no navegador. O orçamento trata conexão com agenda, disponibilidade e notificações. |
| Cliente de sistemas, automação ou IA | Serviços → categoria → detalhe → contato. Três ativações a partir do catálogo. | Sistemas personalizados e OdontoFlow sob orçamento. Automações e IA sob consulta. As dependências de ferramentas, limites e infraestrutura são avaliadas na proposta. |
| Visitante mobile | Contato → WhatsApp no Hero. Uma ativação a partir da página. | Acesso direto aparece antes do formulário. A dobra depende da altura e do cabeçalho. |
| Visitante internacional | Catálogo → serviço ou plano → formulário → alternância do idioma. Duas ou três ativações a partir do item. | Rótulos seguem o idioma, valores continuam em reais e o identificador se mantém. |

## Preços e condições

| Serviço | Valor e natureza |
| --- | --- |
| Landing Pages | A partir de R$ 597 |
| Sites Institucionais e Sistemas de Agendamento | A partir de R$ 997 por oferta |
| Catálogos Digitais e Portfólios Profissionais | A partir de R$ 497 por oferta |
| Lojas Virtuais | A partir de R$ 1.497 |
| Manutenção de Sites | A partir de R$ 99/mês |
| Agentes de IA e Automações Empresariais | Sob consulta |
| Sistemas Personalizados e OdontoFlow | Sob orçamento |

Essencial tem implantação de R$ 1.290 e mensalidade sugerida de R$ 199. Profissional tem R$ 1.690 e R$ 300. Personalizado tem R$ 2.990 e R$ 599. Os três planos dependem de disponibilidade e validação técnica. O catálogo local não possui campanha ativa. A comunicação usa a mesma formatação BRL nas duas versões. [Dados de preços](data/pricing-consistency.json) · [Catálogo](../../../src/commercial.ts)

O orçamento interno usa motivo e identificador conhecido para serviço, plano ou projeto. Testes de rota e alternância cobrem as 11 ofertas, os três planos, links legados, recarga, voltar/avançar e parâmetros inválidos. A origem é inferível pela categoria do identificador. O código não registra uma origem de marketing nem repassa dados digitados via URL. Nos planos, o botão de orçamento leva ao WhatsApp com texto sobre a oferta e o link para conversar sobre o plano abre o formulário. O rótulo principal ainda exige que o visitante descubra o canal ao seguir o link. [Resultados de contato](data/contact-flow-results.json)

## Transparência do formulário

Contato e Serviços exibem o mesmo aviso antes do envio, associado à descrição acessível do botão. O aviso explica a finalidade, menciona EmailJS, descreve o rascunho da página e oferece e-mail para dúvidas. A confirmação e o erro foram testados com respostas simuladas. Configurações de retenção e acesso após o envio dependem do proprietário e dos serviços envolvidos. [Inventário de dados](data/privacy-data-inventory.json) · [SDK EmailJS](https://www.emailjs.com/docs/sdk/send/)
