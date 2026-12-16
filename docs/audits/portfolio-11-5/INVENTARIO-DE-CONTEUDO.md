# Inventário de conteúdo

| Página | Fonte | Ajuste |
| --- | --- | --- |
| Home | `home-content.ts` | Proposta em primeira pessoa, objetivo profissional, graduação e natureza dos destaques. |
| Trajetória | `journey-content.ts` | Busca pela primeira vaga formal, coerente com trabalho freelance. |
| Projetos | `portfolio-projects.ts` e `project-presentation.tsx` | Contribuição, escopo, uso de tecnologias e rótulo do estudo de caso. |
| Habilidades | `skills-content.ts` | Uso de IA, validação do código e evidência de ferramentas ligadas aos projetos. |
| Serviços | `commercial.ts`, `services-store.tsx` e `service-details.ts` | Texto do Hero focado em usos e condições. Guias, catálogo, campanhas e preços conferidos. |
| Contato | `contact-content.ts`, `contact-privacy-content.ts`, `contact-page.tsx`, `interactive.tsx` e `contact-intent.ts` | Finalidade e destino dos dados, atalho WhatsApp, três intenções, formulário de Serviços e contexto por identificador. |
| Navegação | `site-shell.tsx` e `profile.ts` | Rótulos explícitos no submenu de projetos. Destinos profissionais conferidos. |

[Inventário por configuração](data/content-inventory.json) · [Textos anteriores](data/content-before.json) · [Textos revisados](data/content-after.json) · [Diferenças](data/content-changes.json) · [Paridade PT/EN](data/translation-validation.json)

## Mapa de ações

| Finalidade | Ação e destino | Descoberta e resposta |
| --- | --- | --- |
| Explorar projetos | Hero e menu → destaques. Submenu, rodapé e final dos destaques → catálogo. | O submenu explicita os dois destinos e a Home mantém o caminho direto aos três destaques. |
| Consultar um caso | `Ver estudo de caso` → caso com perspectivas. Ações `Abrir` ou `Visualizar` levam à prévia, demo ou site público conforme o item. | Rótulo distingue leitura e navegação externa. As prévias têm retorno de foco validado. |
| Habilidades | Menu, Home e rodapé → visão geral. Submenu → Hard Skills e Soft Skills. | Teclado e toque seguem a navegação convencional. Elementos selecionados têm estado acessível. |
| Trajetória | Sobre → Minha trajetória, ou CTA da seção Sobre. | Preserva capítulos, leitura e navegação. |
| Descobrir serviços | Header, Home e Hero de Serviços → catálogo, filtros e guias. | Abrir detalhes mantém o contexto do card. O link direto tem rota estática. |
| Solicitar orçamento | Card, detalhe ou plano → Contato com assunto contextual ou WhatsApp com texto inicial, conforme a ação. | Ações rotuladas com o serviço ou plano quando cabível. O link interno pré-seleciona o contexto e o destino externo abre em outra aba. |
| Entrar em contato | Navegação, CTAs e rodapé → página Contato. Hero → escolha de motivo. | Foco na escolha de motivos e mensagens da tentativa de envio. |
| Baixar currículo | Header, Home e Contato → PDF. | O nome acessível descreve download e o navegador entrega o arquivo. |
| Visitar GitHub ou LinkedIn | Home, Contato e rodapé → perfis. Casos com código público → repositório. | Links externos com nome acessível. LinkedIn exige validação externa. |
| Abrir WhatsApp | Home, Hero e detalhes de Contato, Serviços e planos → canal direto ou contexto da oferta. | No Hero fica antes dos campos e há caminhos independentes por formulário e e-mail. |

O inventário automatizado registra links e controles por rota e idioma, inclusive destinos repetidos em áreas distintas. Cobre 42 rotas e 28 diálogos em PT e EN, incluindo os 11 serviços e os três projetos publicados. Ativações de filtros, cards e diálogos também são exercitadas nas suítes Playwright. [Inventário de CTAs](data/cta-inventory.json) · [Testes](data/test-results.json)
