# Portfólio Alexsander Gianasi — Relatório consolidado 11.0 e 11.1

Documento de transferência de contexto, consolidado em 12 de dezembro de 2026. Inclui a implementação 11.1, a auditoria 11.0 completa, a evolução dos achados e as evidências principais em texto. O resumo descreve o estado após a 11.1. As referências a problemas ainda abertos na parte 11.0 documentam o diagnóstico anterior às correções.

## Contexto do projeto

O portfólio atende recrutadores de desenvolvimento front-end e full stack e potenciais clientes de sites, aplicações, IA e automações. O projeto usa React, TypeScript, Vite, CSS próprio e ícones Lucide. O build estático usa pré-renderização e hidratação, com português como padrão, inglês e tema que segue o sistema até o visitante escolher uma preferência no navegador. O conteúdo do portfólio fica centralizado em configuração e o contato oferece WhatsApp e formulário EmailJS.

- A Home apresenta o perfil, três projetos, competências e acesso a serviços e contato. Serviços tem catálogo de 11 soluções, três planos e FAQ. Habilidades tem visões Hard Skills e Soft Skills. Minha Trajetória tem capítulos, modo de leitura e navegação por gesto.
- O catálogo de projetos oferece busca, filtros, ordenação, cards Liquid Glass com flip 3D, visões comercial e técnica, galeria e prévia mobile interativa onde disponível. HS Imãs é um projeto real e aponta para o site público. Bella Massa e OdontoFlow são demonstrações locais do mesmo build, em `/projects/padaria/` e `/projects/odontoflow/`.
- Os projetos recebidos entram em `uploads/`, fonte privada e somente leitura. O fluxo existente identifica o slug, registra fingerprint e revisão de privacidade antes da publicação. Bella Massa aparece como pronta e publicada no último `pnpm projects:status`.
- A auditoria 11.0 partiu do commit `3a81272` com alterações em andamento. A 11.1 partiu de `2d698d4` com a árvore limpa e suas correções ficaram no workspace local. A avaliação histórica foi **7,74/10**, com 15 registros. Essa nota pertence à cobertura da 11.0.

## Estado após a 11.1

| ID | Correção implementada | Situação |
|---|---|---|
| AUD-NAV-001 | O menu mobile espera a ativação normal do link quando o WebKit perde foco durante o toque | Validado em quatro navegadores. Safari em iPhone físico pendente |
| AUD-A11Y-001 | A prévia inclui o rótulo visível no nome acessível, com contexto do projeto | Validado nos três projetos, nos dois idiomas e temas |
| AUD-FUN-001 | Busca e relevância normalizam diacríticos, maiúsculas e espaços | Validado em testes unitários e de navegador |
| AUD-I18N-001 | A troca de idioma preserva intenção, serviço, plano ou projeto e a âncora reconhecida | Validado nos 11 serviços e três planos, com suporte aos links históricos |
| AUD-NAV-002 | Erro no idioma da URL com HTTP 404 e skip link na página exibida | Validado no Vite dev e preview. Configuração e reteste do host público pendentes |
| AUD-A11Y-002 | Catálogo passa a ter sequência de títulos h1, h2 e h3 | Validado em PT e EN, incluindo a Home |

Build, lint e typecheck aprovados em Node.js 24.13.1 e pnpm 12.23.0. **103 execuções finais aprovadas** em quatro rodadas de navegador e duas suítes Node. São 68 na suíte global Edge, 21 na matriz Chromium/Firefox/WebKit, quatro de 404 no Edge, quatro de 404 em desenvolvimento, duas unitárias e quatro de importação. A matriz repete cenários por motor. O axe-core passou de sete ocorrências a zero nas regras verificadas. Nenhum novo defeito do produto foi confirmado no recorte retestado.

No WebKit do Windows, um HTML mínimo demonstrou que o perfil pula links comuns com Tab e Alt+Tab. Os testes nesse perfil posicionaram o foco no atalho da 404 e verificaram a ativação real com Enter. A passagem de foco por Tab foi exercitada em Edge, Chromium e Firefox. O teste de envio usa interceptação. Safari em aparelho físico, leitores de tela em aparelhos físicos e entrega real de e-mail permanecem fora da validação executada.

## Continuidade

- A 11.2 depende de autorização do proprietário. O backlog mantém o overflow em Habilidades (`AUD-MOB-001`) e a sobreposição do mascote (`AUD-MOB-002`). Performance (`AUD-PERF-001`) tem etapa própria. Os demais registros históricos continuam no backlog completo abaixo.
- O release depende de validar o host com `SITE_URL`, os documentos de erro `404.html` e `en/404.html` com HTTP 404, os cabeçalhos e as integrações reais. Deploy, commit e push exigem autorização expressa. Originais em `uploads/` são somente leitura e a execução de seus códigos exige autorização específica.
- Os relatórios originais estão reproduzidos abaixo. Os links internos levam às suas seções neste documento. As referências para código, PNG, WebM, JSON e CSV apontam ao repositório e servem para conferência quando ele estiver disponível.

## Evidências principais em texto

| Cenário | Antes | Depois |
|---|---|---|
| Toque em Contato no WebKit | Permaneceu em /. O menu fechou no focusout e o clique atingiu a Home. | Abriu /contato/. O clique chegou ao link Contato com o menu aberto. |
| Busca por `  HS IMAS  ` | 0 resultados. | 1 resultado, com a grafia HS Imãs. |
| Orçamento Essencial ao trocar para EN | `/en/contact/`, seleção vazia. | `/en/contact/?reason=quote&plan=essential&subject=Essential#contact-form`, plano Essential. |
| Erro em inglês seguido de skip link | HTTP 404, idioma `pt-BR`, caminho final `/404.html#main`. | HTTP 404, idioma `en`, caminho final `/en/unknown-audit/?ref=testing#main` e foco em `main`. |
| axe-core 4.14.1 | 7 ocorrências nas sete verificações direcionadas. | 0 ocorrências nas mesmas regras e telas. |

## Índice dos 31 documentos incluídos

### 11.1 · Correções e estabilidade

- [00 · Portfólio 11.1 — Estabilidade funcional](#portfolio-11-1-00-leia-me)
- [01 · Resumo executivo](#portfolio-11-1-01-resumo-executivo)
- [02 · Relatório de correções](#portfolio-11-1-02-relatorio-de-correcoes)
- [03 · Testes de regressão](#portfolio-11-1-03-testes-de-regressao)
- [04 · Navegação cross-browser](#portfolio-11-1-04-navegacao-cross-browser)
- [05 · Acessibilidade](#portfolio-11-1-05-acessibilidade)
- [06 · Internacionalização e contexto de contato](#portfolio-11-1-06-internacionalizacao)
- [07 · Backlog atualizado](#portfolio-11-1-07-backlog-atualizado)
- [08 · Arquivos alterados](#portfolio-11-1-08-arquivos-alterados)
- [09 · Pendências e próxima fase](#portfolio-11-1-09-pendencias-e-proxima-fase)

### 11.0 · Auditoria de qualidade

- [00 · Auditoria 11.0 do portfólio Alex Gianasi](#portfolio-11-0-00-leia-me)
- [01 · Resumo executivo](#portfolio-11-0-01-resumo-executivo)
- [02 · Inventário da aplicação](#portfolio-11-0-02-inventario-da-aplicacao)
- [03 · Relatório integrado de testes](#portfolio-11-0-03-relatorio-completo)
- [04 · Interface e experiência](#portfolio-11-0-04-ui-ux)
- [05 · Responsividade em desktop](#portfolio-11-0-05-responsividade-desktop)
- [06 · Responsividade mobile](#portfolio-11-0-06-responsividade-mobile)
- [07 · Responsividade em tablet](#portfolio-11-0-07-responsividade-tablet)
- [08 · Animações e movimento](#portfolio-11-0-08-animacoes-e-movimento)
- [09 · Navegação](#portfolio-11-0-09-navegacao)
- [10 · Performance e orçamento de carregamento](#portfolio-11-0-10-performance)
- [11 · Acessibilidade](#portfolio-11-0-11-acessibilidade)
- [12 · Arquitetura e código](#portfolio-11-0-12-arquitetura-e-codigo)
- [13 · Segurança e privacidade](#portfolio-11-0-13-seguranca-e-privacidade)
- [14 · SEO e publicação](#portfolio-11-0-14-seo)
- [15 · Temas e idiomas](#portfolio-11-0-15-temas-e-internacionalizacao)
- [16 · Avaliação comercial](#portfolio-11-0-16-avaliacao-comercial)
- [17 · Avaliação para recrutamento](#portfolio-11-0-17-avaliacao-recrutador)
- [18 · Backlog de problemas](#portfolio-11-0-18-backlog-de-problemas)
- [19 · Plano de correções](#portfolio-11-0-19-plano-de-correcoes)
- [20 · Prontidão para produção](#portfolio-11-0-20-prontidao-para-producao)

## Portfólio 11.1 · Correções e estabilidade

<a id="portfolio-11-1-00-leia-me"></a>

### 11.1 · 00 · Portfólio 11.1 — Estabilidade funcional

Correções verificadas em 12 de dezembro de 2026 no workspace `P:\Portifolio`, a partir do commit `2d698d4`. O Git estava limpo antes da primeira alteração. Os seis problemas autorizados foram reproduzidos nessa versão antes da implementação. A [auditoria 11.0](#portfolio-11-0-00-leia-me) permanece como registro histórico.

| Documento | Conteúdo |
|---|---|
| [01 · Resumo executivo](#portfolio-11-1-01-resumo-executivo) | Resultado e condições de aceite |
| [02 · Relatório de correções](#portfolio-11-1-02-relatorio-de-correcoes) | Causa, solução e evidências por ID |
| [03 · Testes de regressão](#portfolio-11-1-03-testes-de-regressao) | Comandos, cobertura e resultados |
| [04 · Navegação cross-browser](#portfolio-11-1-04-navegacao-cross-browser) | Eventos de toque, destinos e recuperação |
| [05 · Acessibilidade](#portfolio-11-1-05-acessibilidade) | Nomes acessíveis, foco, títulos e axe-core |
| [06 · Internacionalização](#portfolio-11-1-06-internacionalizacao) | Contexto de contato e recuperação de rota |
| [07 · Backlog atualizado](#portfolio-11-1-07-backlog-atualizado) | Estados e continuidade da auditoria 11.0 |
| [08 · Arquivos alterados](#portfolio-11-1-08-arquivos-alterados) | Inventário de código e evidências |
| [09 · Pendências e próxima fase](#portfolio-11-1-09-pendencias-e-proxima-fase) | Validação física, hospedagem e escopo futuro |

Os [dados anteriores](portfolio-11-1/data/before.json) e [posteriores](portfolio-11-1/data/after.json) registram os eventos capturados no navegador, o resultado do axe-core e o estado observado nos fluxos. As capturas [anteriores](portfolio-11-1/evidence/before) e [posteriores](portfolio-11-1/evidence/after) acompanham os resultados das [suítes](portfolio-11-1/data/test-results.json) e os [estados por ID](portfolio-11-1/data/issues-status.json).

<a id="portfolio-11-1-01-resumo-executivo"></a>

### 11.1 · 01 · Resumo executivo

Os seis problemas autorizados no Portfólio 11.1 foram reproduzidos e tiveram correções implementadas. Cinco estão validados nos ambientes disponíveis. A navegação mobile passou nos perfis emulados e aguarda confirmação no Safari de um iPhone físico. A página de erro foi validada em dev e no preview. Sua resposta no domínio público depende da configuração da hospedagem.

- O menu mobile abre o destino no primeiro toque. Links de âncora levam o foco à seção correta.
- Os controles de prévia anunciam o rótulo exibido e o projeto. O catálogo segue a sequência `h1`, `h2`, `h3`.
- A busca encontra `HS Imãs` com ou sem acentos e lida com espaços extras.
- A troca PT/EN mantém a seleção pública dos 11 serviços, dos três planos e a intenção de contato. Links antigos com assuntos conhecidos continuam funcionando.
- Endereços ausentes respondem com HTTP 404 no idioma correspondente. O skip link leva o foco ao conteúdo na URL atual.

Lint, typecheck e build aprovados em Node.js 24 com pnpm. A suíte global aprovou 68 testes, incluindo os 47 existentes. Também passaram dois testes unitários e quatro de integração da importação. O axe-core passou de sete ocorrências para zero nas regras e telas direcionadas. Os quatro navegadores e sua cobertura constam no [relatório cross-browser](#portfolio-11-1-04-navegacao-cross-browser) e os totais por execução no [relatório de regressão](#portfolio-11-1-03-testes-de-regressao).

Na comparação de capturas, o menu mobile aberto e quatro prévias ficaram idênticos em pixels. Header desktop, dropdown, catálogo inicial e as outras duas prévias diferiram em até 0,0012% dos pixels. Os pares do toque, da busca, do Contato em inglês e da 404 em inglês mostram as mudanças funcionais esperadas. [Comparação visual](portfolio-11-1/data/visual-comparison.json)

O trabalho foi entregue localmente. A [lista de arquivos](#portfolio-11-1-08-arquivos-alterados), o [backlog atualizado](#portfolio-11-1-07-backlog-atualizado) e as [pendências](#portfolio-11-1-09-pendencias-e-proxima-fase) permitem revisar o recorte antes de autorizar a próxima etapa.

<a id="portfolio-11-1-02-relatorio-de-correcoes"></a>

### 11.1 · 02 · Relatório de correções

<a id="portfolio-11-1-02-relatorio-de-correcoes-aud-nav-001--p1--menu-mobile"></a>

#### AUD-NAV-001 · P1 · Menu mobile

Na Home em perfil iPhone 13, abrir o menu e tocar em Contato deixava o visitante na Home. O foco saía do link Início com `relatedTarget` nulo. O React fechava o menu antes que o clique sintetizado pelo WebKit ativasse o novo link. A captura anterior registra o clique em um elemento da Home após o fechamento.

O Header e seus submenus passaram a fechar por perda de foco com destino externo conhecido, toque fora da barra ou ativação do link. O foco inicial, Escape e a navegação nativa foram preservados. Nenhum temporizador foi acrescentado ao fluxo. O teste permanente percorre os destinos nos dois idiomas, valida foco nas âncoras e cobre interações rápidas, teclado, mouse, tema e acesso ao PDF do currículo.

| Item | Registro |
|---|---|
| Implementação e teste | [App.tsx](../../src/App.tsx), [stability-menu.spec.mjs](../../tests/stability-menu.spec.mjs) |
| Antes | [Toque sem navegação](portfolio-11-1/evidence/before/menu-mobile-after-tap.png), [sequência de eventos](portfolio-11-1/data/before.json) |
| Depois | [Contato após um toque](portfolio-11-1/evidence/after/menu-mobile-after-tap.png), [sequência de eventos](portfolio-11-1/data/after.json) |
| Reteste | Chromium, Edge, Firefox e WebKit passaram nos três casos de menu por navegador. |
| Risco e estado | **Correção implementada, validação física pendente.** Falta verificar Safari em um iPhone físico. |

<a id="portfolio-11-1-02-relatorio-de-correcoes-aud-a11y-001--p1--nome-acessível-das-prévias"></a>

#### AUD-A11Y-001 · P1 · Nome acessível das prévias

Os botões mostravam `Interagir` ou `Try it`, enquanto `aria-label` substituía esse texto por `Testar versão mobile` ou `Try mobile preview`. A regra `label-content-name-mismatch` apontava o botão nos três projetos em ambos os idiomas.

O mesmo texto visível agora abre o nome acessível. O contexto da prévia mobile e o título do projeto continuam disponíveis. O ícone é decorativo. Foram testadas a abertura da prévia por teclado, contenção de foco, restauração de foco, fechamento e remoção do iframe ao retornar à apresentação.

| Item | Registro |
|---|---|
| Implementação e testes | [project-presentation.tsx](../../src/project-presentation.tsx), [stability-projects.spec.mjs](../../tests/stability-projects.spec.mjs), [portfolio.spec.mjs](../../tests/portfolio.spec.mjs) |
| Antes | [Prévia PT](portfolio-11-1/evidence/before/preview-pt-hs-imas.png), [seis ocorrências no axe](portfolio-11-1/data/before.json) |
| Depois | [Prévia PT](portfolio-11-1/evidence/after/preview-pt-hs-imas.png), [rótulos e axe](portfolio-11-1/data/after.json) |
| Reteste | Quatro combinações de idioma e tema, com os três projetos em cada uma. Zero violações na regra verificada. |
| Risco e estado | **Corrigido e validado.** A avaliação do conteúdo de terceiros no iframe e em tecnologia assistiva física permanece fora desta verificação. |

<a id="portfolio-11-1-02-relatorio-de-correcoes-aud-fun-001--p2--busca-sem-diacríticos"></a>

#### AUD-FUN-001 · P2 · Busca sem diacríticos

No catálogo, `HS Imãs` retornava o projeto. `  HS IMAS  ` retornava zero resultados porque o filtro e a ordenação só convertiam maiúsculas e minúsculas. A composição Unicode também podia afetar a comparação.

A consulta e os campos pesquisáveis usam normalização NFD, remoção de marcas combinantes, letras minúsculas e compactação de espaços. O mesmo tratamento é usado na pontuação de relevância do título. A apresentação mantém a grafia original. Os testes cobrem acentos, Unicode, espaços, catálogo vazio, tecnologias, contador, filtros e ordenação.

| Item | Registro |
|---|---|
| Implementação e testes | [project-search.ts](../../src/project-search.ts), [App.tsx](../../src/App.tsx), [project-search.test.mjs](../../tests/project-search.test.mjs), [stability-search.spec.mjs](../../tests/stability-search.spec.mjs) |
| Antes | [Zero resultados para HS IMAS](portfolio-11-1/evidence/before/catalog-search.png) |
| Depois | [HS Imãs encontrado](portfolio-11-1/evidence/after/catalog-search.png) |
| Reteste | Dois testes unitários e dois testes de navegador em PT e EN aprovados. |
| Risco e estado | **Corrigido e validado.** A revisão abrange os campos já indexados pelo catálogo. |

<a id="portfolio-11-1-02-relatorio-de-correcoes-aud-i18n-001--p2--contexto-de-contato"></a>

#### AUD-I18N-001 · P2 · Contexto de contato

Ao abrir `?reason=quote&subject=Essencial#contact-form` e trocar para inglês, a URL perdia os parâmetros e o plano selecionado. O alternador conhecia apenas o idioma e a rota, enquanto o formulário interpretava o assunto por valor localizado.

O motivo e o identificador de serviço, plano ou projeto são recuperados de uma lista de valores conhecidos. O assunto reconhecido é traduzido no novo idioma. Links antigos com `subject` conhecido continuam aceitos. A troca de idioma preserva as duas âncoras do contato. Valores livres de campos privados e parâmetros desconhecidos ficam de fora da URL gerada.

| Item | Registro |
|---|---|
| Implementação e teste | [contact-intent.ts](../../src/contact-intent.ts), [contact-page.tsx](../../src/contact-page.tsx), [commercial.ts](../../src/commercial.ts), [services-store.tsx](../../src/services-store.tsx), [App.tsx](../../src/App.tsx), [stability-contact.spec.mjs](../../tests/stability-contact.spec.mjs) |
| Antes | [Plano ausente em inglês](portfolio-11-1/evidence/before/contact-en.png) |
| Depois | [Essential selecionado em inglês](portfolio-11-1/evidence/after/contact-en.png), [estado do formulário](portfolio-11-1/data/after.json) |
| Reteste | Seis casos, incluindo idas e voltas entre idiomas a partir dos 11 serviços e dos três planos. |
| Risco e estado | **Corrigido e validado.** A tradução preserva a intenção pública selecionada. Os testes usaram dados fictícios e não enviaram mensagens. |

<a id="portfolio-11-1-02-relatorio-de-correcoes-aud-nav-002--p2--erro-localizado-e-skip-link"></a>

#### AUD-NAV-002 · P2 · Erro localizado e skip link

Uma rota inexistente sob `/en/` recebia o HTML português no preview. Em ambos os idiomas, o skip link apontava para o arquivo genérico `404.html`, trocando de documento e descartando caminho e consulta. O middleware escolhia um único documento e o link usava a rota nominal do erro.

Dev e preview selecionam o documento PT ou EN pelo caminho da requisição e respondem com HTTP 404. Os dois documentos estáticos usam a base absoluta do site. O skip link aponta para `#main` no endereço exibido, preserva consulta e idioma e move o foco na própria página. A alternância de idioma usa o caminho ausente equivalente e preserva a consulta e o fragmento.

| Item | Registro |
|---|---|
| Implementação e teste | [vite.config.ts](../../vite.config.ts), [render.mjs](../../scripts/render.mjs), [App.tsx](../../src/App.tsx), [stability-recovery.spec.mjs](../../tests/stability-recovery.spec.mjs) |
| Antes | [URL inglesa com erro em português](portfolio-11-1/evidence/before/error-en.png), [URL e foco após o skip link](portfolio-11-1/data/before.json) |
| Depois | [404 em português](portfolio-11-1/evidence/after/error-pt.png), [404 em inglês](portfolio-11-1/evidence/after/error-en.png), [status, URL e foco](portfolio-11-1/data/after.json) |
| Reteste | Quatro casos em dev. Preview validado no Edge e nos outros três motores. |
| Risco e estado | **Corrigido e validado em dev e preview.** A regra equivalente e o status HTTP público dependem da futura hospedagem. |

<a id="portfolio-11-1-02-relatorio-de-correcoes-aud-a11y-002--p3--hierarquia-de-títulos"></a>

#### AUD-A11Y-002 · P3 · Hierarquia de títulos

O catálogo saltava diretamente de `h1` para `h3`. O card compartilhado tinha `h3` correto para a Home, em que já existe um `h2` acima da galeria.

O catálogo agora inclui um `h2` localizado e disponível na árvore de acessibilidade antes dos resultados. O componente compartilhado e sua apresentação visual continuam consistentes entre as páginas.

| Item | Registro |
|---|---|
| Implementação e teste | [App.tsx](../../src/App.tsx), [content.ts](../../src/content.ts), [stability-projects.spec.mjs](../../tests/stability-projects.spec.mjs) |
| Antes | [Uma ocorrência de heading-order no catálogo](portfolio-11-1/data/before.json) |
| Depois | [Catálogo](portfolio-11-1/evidence/after/catalog-light.png), [axe sem ocorrência na regra](portfolio-11-1/data/after.json) |
| Reteste | Dois casos aprovados, com catálogo, estado vazio e destaques da Home em PT e EN. |
| Risco e estado | **Corrigido e validado.** A verificação cobre a sequência de títulos dos dois pontos que usam os cards. |

<a id="portfolio-11-1-03-testes-de-regressao"></a>

### 11.1 · 03 · Testes de regressão

<a id="portfolio-11-1-03-testes-de-regressao-base-e-execução-final"></a>

#### Base e execução final

Ambiente Windows com Node.js `24.13.1`, pnpm `12.23.0`, build Vite e Playwright. O commit base era `2d698d4` com árvore limpa. Lint, typecheck e build já passavam. A suíte existente no Edge tinha 47 aprovações. Os seis defeitos foram reproduzidos separadamente porque esse conjunto anterior não exercitava os cenários que falhavam. [Suíte antes](portfolio-11-1/data/playwright-before.json) · [Reproduções antes](portfolio-11-1/data/before.json)

| Verificação | Resultado |
|---|---|
| `pnpm lint` | Aprovado, zero avisos do ESLint. |
| `pnpm typecheck` | Aprovado. |
| `pnpm build` | Aprovado. Build cliente, SSR usado pelo prerender e documentos estáticos gerados. |
| `pnpm test:unit` | 2 aprovados, zero reprovados ou ignorados. |
| `pnpm test:projects` | 4 aprovados, zero reprovados ou ignorados. |
| `pnpm test:e2e` no Edge sobre o build | 68 aprovados, zero reprovados ou ignorados. |
| Menu e recuperação no Chromium, Firefox e WebKit | 21 aprovados, sete por motor. |
| Recuperação em dev | 4 aprovados. Os mesmos cenários foram repetidos no preview. |
| Recuperação no Edge após ajuste da asserção de visibilidade | 4 aprovados. |
| axe-core | Sete verificações direcionadas em catálogo e diálogos. Zero violações nas regras avaliadas. |

A suíte global inclui Home, Trajetória, Projetos, Habilidades, Serviços, Contato, dropdowns, flip cards, modais, filtros, formulários, tema, idiomas, toque, teclado e movimento reduzido. O caso de envio existente usa interceptação do EmailJS. Os testes de importação usam diretório temporário para exercitar rascunhos e proteger a origem. [Suíte depois](portfolio-11-1/data/playwright-after.json) · [Resultados estruturados](portfolio-11-1/data/test-results.json)

Para reproduzir os testes do preview na raiz do projeto, use os comandos abaixo com os navegadores do Playwright instalados.

```powershell
pnpm build
$env:PLAYWRIGHT_CHANNEL = 'msedge'
pnpm test:e2e
Remove-Item Env:PLAYWRIGHT_CHANNEL
pnpm test:e2e tests/stability-menu.spec.mjs tests/stability-recovery.spec.mjs --browser=all
```

<a id="portfolio-11-1-03-testes-de-regressao-retestes-por-correção"></a>

#### Retestes por correção

| ID | Reteste direcionado durante a implementação | Cobertura permanente |
|---|---|---|
| AUD-NAV-001 | 9 aprovados em três motores antes de avançar. | 3 casos por motor, com 12 destinos por idioma e interações de mouse e teclado. |
| AUD-A11Y-001 | 4 aprovados nos temas e idiomas. | 4 cenários × 3 projetos, com nomes, foco, Escape e abertura de iframe. |
| AUD-FUN-001 | 2 unitários e 2 de navegador aprovados. | Normalização, termos exatos e sem acento, filtros, ordenação, contador e estado vazio. |
| AUD-I18N-001 | 6 aprovados. | 11 serviços, três planos, projeto, contato profissional, outros assuntos, acesso direto, refresh e histórico. |
| AUD-NAV-002 | 4 aprovados em dev e 4 no preview antes da rodada cross-browser. | URLs inválidas PT/EN, status, fragmentos, foco, header, footer e preferência de tema. |
| AUD-A11Y-002 | 2 aprovados em PT e EN. | Catálogo preenchido, sem resultados e hierarquia dos destaques na Home. |

A primeira rodada de menu tinha localizadores que consultavam links ocultos e um clique externo situado dentro da barra. O teste de prévia também assumia que o foco inicial sempre cairia no botão Fechar, embora o diálogo possa escolher outro controle interno. Esses testes foram ajustados para observar o comportamento esperado. Na primeira rodada cross-browser, três casos da 404 falharam no passo de Tab em WebKit. O [teste mínimo](portfolio-11-1/data/keyboard-probe.txt) encontrou o mesmo comportamento sem código do portfólio. A rodada final confirma a ativação pelo teclado em WebKit após atribuir foco ao link e mantém o teste de Tab nos outros motores. [Detalhes cross-browser](#portfolio-11-1-04-navegacao-cross-browser-recuperação-de-endereços-inexistentes)

<a id="portfolio-11-1-03-testes-de-regressao-capturas-e-limites"></a>

#### Capturas e limites

Foram registradas 16 capturas antes e 16 depois, mais uma gravação do menu em WebKit. Os pares cobrem desktop, mobile, dropdown, catálogo, formulário, erro e prévias nos dois temas. O detector da skill Impeccable retornou zero achados nos três componentes verificados. A comparação de pixels foi usada para identificar variações, com inspeção dos estados esperados do menu, da busca, do Contato e da 404. [Evidências](portfolio-11-1/evidence) · [Comparação](portfolio-11-1/data/visual-comparison.json)

Os totais da matriz cross-browser representam execuções dos mesmos casos em motores diferentes. A validação física em iPhone, o envio real de mensagens e a resposta do futuro host continuam pendentes. [Pendências](#portfolio-11-1-09-pendencias-e-proxima-fase)

<a id="portfolio-11-1-04-navegacao-cross-browser"></a>

### 11.1 · 04 · Navegação cross-browser

<a id="portfolio-11-1-04-navegacao-cross-browser-menu"></a>

#### Menu

O rastreamento começa com o menu aberto. Foram registrados `pointerdown`, `pointerup`, `touchstart`, `touchend`, foco, perda de foco, `focusout` e `click` em fase de captura. Em WebKit, `focusout` com `relatedTarget: null` podia ocorrer antes de `click`. Antes da correção, o link saía da área interativa e o clique atingia a Home. Depois da correção, o mesmo toque chega ao link Contato e abre `/contato/`. Edge, Chromium e Firefox já completavam esse toque na reprodução anterior. [Eventos antes](portfolio-11-1/data/before.json) · [Eventos depois](portfolio-11-1/data/after.json) · [Gravação WebKit](portfolio-11-1/evidence/recordings/webkit-menu.webm)

| Motor | Ambiente | Cobertura no preview |
|---|---|---|
| Chromium 159.0.8154.6 | Playwright no Windows, perfil Pixel 7 | Menu PT, menu EN, mouse e teclado, quatro casos de erro. |
| Firefox 159.0 | Playwright no Windows, touch emulado com viewport responsiva | Menu PT, menu EN, mouse e teclado, quatro casos de erro. |
| WebKit 27.2 | Playwright no Windows, perfil iPhone 13 | Menu PT, menu EN, mouse e teclado, quatro casos de erro. |
| Microsoft Edge 159.0.4402.55 | Playwright no Windows, perfil Pixel 7 e desktop | Menu PT, menu EN, mouse e teclado, quatro casos de erro na suíte global. |

Os casos de toque alternam `320×568`, `360×640`, `390×844`, `430×932`, `768×1024` e `844×390`. Em cada idioma, percorrem Início, Sobre, Minha trajetória, Projetos, Portfólio, Habilidades, Visão geral, Hard Skills, Soft Skills, Serviços e Contato, incluindo Contato a partir da Trajetória. Também conferem o PDF do currículo, a alternância de idioma e o tema salvo. O teste com mouse e teclado cobre abertura por Enter, foco inicial, Escape, clique fora, alternância repetida e hover desktop em `1440×900`.

| Captura | Antes | Depois |
|---|---|---|
| Header mobile com menu | [Antes](portfolio-11-1/evidence/before/menu-mobile.png) | [Depois](portfolio-11-1/evidence/after/menu-mobile.png) |
| Após tocar em Contato | [Antes](portfolio-11-1/evidence/before/menu-mobile-after-tap.png) | [Depois](portfolio-11-1/evidence/after/menu-mobile-after-tap.png) |
| Header desktop | [Antes](portfolio-11-1/evidence/before/header-desktop.png) | [Depois](portfolio-11-1/evidence/after/header-desktop.png) |
| Dropdown desktop | [Antes](portfolio-11-1/evidence/before/dropdown-desktop.png) | [Depois](portfolio-11-1/evidence/after/dropdown-desktop.png) |

Safari em iPhone físico permanece pendente. Os perfis de Android e tablet também são emulados.

<a id="portfolio-11-1-04-navegacao-cross-browser-recuperação-de-endereços-inexistentes"></a>

#### Recuperação de endereços inexistentes

O acesso direto e o reload retornaram 404 genuíno em português e inglês, incluindo caminhos aninhados e endereços com parâmetros e fragmentos. Tab trouxe foco ao skip link no Edge, Chromium e Firefox. O WebKit emulado no Windows saltou links comuns com Tab e Alt+Tab também em um HTML mínimo. Nesse perfil, o teste atribui foco ao link e verifica a visibilidade e a ativação por Enter. Nos quatro navegadores, Enter moveu o foco para `main`, mantendo o mesmo documento, a consulta e o caminho solicitado. A suíte também verificou os links da Home, do header e do footer, o tema salvo e a troca de idioma. [Testes](../../tests/stability-recovery.spec.mjs) · [Resultados](portfolio-11-1/data/test-results.json) · [Playwright · navegação de links em WebKit](https://github.com/microsoft/playwright/issues/5609)

| Ambiente | Resultado |
|---|---|
| Vite dev | Quatro casos aprovados, com `Content-Type: text/html` e status HTTP 404. |
| Vite preview | Edge, Chromium, Firefox e WebKit aprovados no build estático. |
| Hospedagem definitiva | Validação pendente. O host deverá servir `404.html` ou `en/404.html` segundo o prefixo, com resposta 404 e URL solicitada preservada. |

<a id="portfolio-11-1-05-acessibilidade"></a>

### 11.1 · 05 · Acessibilidade

<a id="portfolio-11-1-05-acessibilidade-nome-acessível-das-prévias"></a>

#### Nome acessível das prévias

O nome acessível começa com o texto realmente exibido, como em `Interagir · Versão mobile interativa · HS Imãs` e `Try it · Interactive mobile preview · HS Imãs`. Isso permite identificar o botão pelo rótulo visual e distinguir o projeto em controles com a mesma ação. O teste cobre o critério WCAG 2.2, 2.5.3, Label in Name, para esses controles. [W3C · Understanding Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)

| Verificação axe-core 4.14.1 | Antes | Depois |
|---|---:|---:|
| `label-content-name-mismatch` em HS Imãs, OdontoFlow e Bella Massa, em PT e EN | 6 | 0 |
| `heading-order` no catálogo de projetos | 1 | 0 |

Os quatro casos de prévia passam pelos três projetos em PT claro, PT escuro, EN claro e EN escuro. Os testes verificam abertura por teclado, texto visível e nome calculado, foco dentro do diálogo, impossibilidade de mover foco para o plano de fundo e restauração ao acionar Escape. O iframe é removido ao fechar a prévia. A navegação ao site externo do HS Imãs foi simulada no teste direcionado para verificar foco sem depender do serviço externo.

<a id="portfolio-11-1-05-acessibilidade-títulos-e-recuperação-por-teclado"></a>

#### Títulos e recuperação por teclado

A sequência do catálogo é `h1` da página, `h2` da coleção e `h3` dos projetos. Em PT e EN, o teste automatizado verifica os títulos dos resultados, a coleção sem resultados e a seção de projetos na Home. O `h2` do catálogo usa a classe de conteúdo visualmente oculto já utilizada no portfólio.

Na 404, Tab exibe o skip link nos perfis Edge, Chromium e Firefox. O teste no WebKit para Windows atribui foco ao link devido ao comportamento de teclado do ambiente. Enter move o foco ao `main` do endereço atual nos quatro navegadores. No menu, Escape retorna o foco ao botão que o abre e a navegação por teclado segue os links originais. [Detalhes do teste por navegador](#portfolio-11-1-04-navegacao-cross-browser-recuperação-de-endereços-inexistentes)

Os resultados se referem aos casos avaliados. Uma declaração de conformidade integral com WCAG exigiria cobertura adicional, incluindo testes com tecnologias assistivas. [Testes de prévias e títulos](../../tests/stability-projects.spec.mjs) · [Dados antes](portfolio-11-1/data/before.json) · [Dados depois](portfolio-11-1/data/after.json)

<a id="portfolio-11-1-06-internacionalizacao"></a>

### 11.1 · 06 · Internacionalização e contexto de contato

O motivo vem da lista existente de intenções. Serviços, planos e projetos usam seus identificadores estáveis. O formulário traduz o assunto a partir dos cadastros e o alternador reaproveita a intenção pública selecionada. A âncora do formulário ou das opções de contato permanece na URL quando já está selecionada.

| Origem | PT | EN |
|---|---|---|
| Plano Essencial | `/contato/?reason=quote&plan=essential&subject=Essencial#contact-form` | `/en/contact/?reason=quote&plan=essential&subject=Essential#contact-form` |
| Plano Profissional | `plan=professional` · Profissional | `plan=professional` · Professional |
| Plano Personalizado | `plan=custom` · Personalizado | `plan=custom` · Custom |
| Serviços e projetos | `service` ou `project` com slug do cadastro | Mesmo slug e assunto exibido no idioma de destino |
| Contato profissional e outros assuntos | Motivo selecionado | Mesmo identificador e rótulo traduzido |

A leitura também reconhece `reason=quote&subject=Essencial` como link antigo. Identificadores desconhecidos e parâmetros que não descrevem um contexto conhecido são descartados na troca de idioma. Nome, e-mail e mensagem digitados nunca são incorporados ao link.

Os testes acionaram os links dos 11 serviços e três planos diretamente nos fluxos originais, em ambos os idiomas. Abrangem acesso direto, reload, Voltar, Avançar, parâmetros legados ou inválidos, projeto, contato profissional e outros assuntos. Nenhuma mensagem de teste foi enviada. [Casos do formulário](../../tests/stability-contact.spec.mjs) · [Contato PT](portfolio-11-1/evidence/after/contact-pt.png) · [Contato EN](portfolio-11-1/evidence/after/contact-en.png)

Em endereços inexistentes, o prefixo `/en/` define a versão inglesa no dev e no preview. A troca entre PT e EN leva ao caminho ausente correspondente, com parâmetros e fragmento preservados. [Navegação e 404](#portfolio-11-1-04-navegacao-cross-browser)

<a id="portfolio-11-1-07-backlog-atualizado"></a>

### 11.1 · 07 · Backlog atualizado

| ID | Prioridade | Estado anterior | Estado atual | Evidência |
|---|---|---|---|---|
| AUD-NAV-001 | P1 | Confirmado | Correção implementada, validação física pendente | [Eventos e testes](#portfolio-11-1-04-navegacao-cross-browser-menu) |
| AUD-A11Y-001 | P1 | Confirmado | Corrigido e validado | [Prévia e axe](#portfolio-11-1-05-acessibilidade-nome-acessível-das-prévias) |
| AUD-FUN-001 | P2 | Confirmado | Corrigido e validado | [Antes](portfolio-11-1/evidence/before/catalog-search.png) · [Depois](portfolio-11-1/evidence/after/catalog-search.png) |
| AUD-I18N-001 | P2 | Confirmado | Corrigido e validado | [Contato em inglês antes](portfolio-11-1/evidence/before/contact-en.png) · [Depois](portfolio-11-1/evidence/after/contact-en.png) |
| AUD-NAV-002 | P2 | Confirmado | Corrigido e validado em dev e preview | [Status, endereço e foco](#portfolio-11-1-04-navegacao-cross-browser-recuperação-de-endereços-inexistentes) |
| AUD-A11Y-002 | P3 | Confirmado | Corrigido e validado | [Semântica e axe](#portfolio-11-1-05-acessibilidade-títulos-e-recuperação-por-teclado) |

Os demais achados e oportunidades continuam registrados no [backlog 11.0](#portfolio-11-0-18-backlog-de-problemas). O [registro estruturado](portfolio-11-1/data/issues-status.json) contém os estados e a evidência de cada item autorizado. A validação da 404 no domínio público depende de hospedagem e está detalhada nas [pendências](#portfolio-11-1-09-pendencias-e-proxima-fase).

Nenhum novo defeito do produto foi confirmado nos fluxos avaliados. Divergências do ambiente de testes estão no [relatório de regressão](#portfolio-11-1-03-testes-de-regressao).

<a id="portfolio-11-1-08-arquivos-alterados"></a>

### 11.1 · 08 · Arquivos alterados

<a id="portfolio-11-1-08-arquivos-alterados-aplicação"></a>

#### Aplicação

| Arquivo | Alteração |
|---|---|
| [src/App.tsx](../../src/App.tsx) | Ativação do menu, pesquisa, título semântico e navegação contextual em Contato e 404. |
| [src/project-search.ts](../../src/project-search.ts) | Normalização compartilhada para consulta, campos pesquisáveis e relevância. |
| [src/project-presentation.tsx](../../src/project-presentation.tsx) | Texto visível no nome acessível de cada prévia. |
| [src/content.ts](../../src/content.ts) | Título de coleção acessível em PT e EN. |
| [src/contact-intent.ts](../../src/contact-intent.ts) | Leitura, validação e tradução da intenção comercial. |
| [src/contact-page.tsx](../../src/contact-page.tsx) | Sincronização da intenção escolhida no formulário com o alternador de idioma. |
| [src/commercial.ts](../../src/commercial.ts) | Slugs dos três planos, com os valores e nomes existentes. |
| [src/services-store.tsx](../../src/services-store.tsx) | Links contextualizados por serviço ou plano. |
| [vite.config.ts](../../vite.config.ts) | Fallback de HTML localizado com HTTP 404 em dev e preview. |
| [scripts/render.mjs](../../scripts/render.mjs) | Base absoluta do site nas duas páginas estáticas de erro. |

<a id="portfolio-11-1-08-arquivos-alterados-validações"></a>

#### Validações

| Arquivo | Cobertura |
|---|---|
| [package.json](../../package.json) | Comando `pnpm test:unit` usando o executor do Node.js. |
| [tests/project-search.test.mjs](../../tests/project-search.test.mjs) | Normalização, Unicode, espaços e pontuação. |
| [tests/portfolio.spec.mjs](../../tests/portfolio.spec.mjs) | Localizador da prévia com o nome acessível corrigido. |
| [tests/stability-menu.spec.mjs](../../tests/stability-menu.spec.mjs) | Toque, teclado, mouse, foco, destinos e quebra responsiva. |
| [tests/stability-projects.spec.mjs](../../tests/stability-projects.spec.mjs) | Prévias, foco, temas, idiomas e semântica. |
| [tests/stability-search.spec.mjs](../../tests/stability-search.spec.mjs) | Consultas PT/EN, filtros, ordenação e contador. |
| [tests/stability-contact.spec.mjs](../../tests/stability-contact.spec.mjs) | Contexto dos serviços, planos e projetos, histórico e parâmetros. |
| [tests/stability-recovery.spec.mjs](../../tests/stability-recovery.spec.mjs) | Erros PT/EN, status HTTP, skip link e recuperação da navegação. |

Esta pasta reúne dez relatórios, dados estruturados, capturas antes e depois e uma gravação. O diff dos arquivos da aplicação ficou em dez arquivos. A suíte de testes e o comando de testes unitários ocupam os outros oito. Estilos, lockfile, conteúdo dos projetos, originais em `uploads/` e evidências 11.0 foram preservados.

<a id="portfolio-11-1-09-pendencias-e-proxima-fase"></a>

### 11.1 · 09 · Pendências e próxima fase

1. **Safari em iPhone físico.** Repetir o fluxo Contato a partir da Home e da Trajetória, links de âncora, submenus, toque fora, currículo e interação rápida. Registrar modelo, versão do sistema e vídeo. A emulação iPhone 13 em WebKit aprovou os casos exercitados.
2. **404 na hospedagem definitiva.** Confirmar que `/endereco-ausente/` recebe `404.html`, que `/en/unknown-audit/` recebe `en/404.html` e que ambos respondem HTTP 404 mantendo a URL. Repetir com consulta, fragmento, reload, skip link e link para a Home. Os servidores dev e preview já passaram nesses casos.
3. **Validação manual adicional.** Leitores de tela em aparelhos físicos e envio real via EmailJS ficaram fora da execução. A suíte de regressão usou interceptação no teste de envio.

Responsividade, sobreposição do mascote e `AUD-PERF-001` continuam no backlog 11.0. Esta entrega conclui a implementação do recorte 11.1. A próxima fase depende da aprovação do proprietário. [Plano da auditoria original](#portfolio-11-0-19-plano-de-correcoes)

## Portfólio 11.0 · Auditoria de qualidade

<a id="portfolio-11-0-00-leia-me"></a>

### 11.0 · 00 · Auditoria 11.0 do portfólio Alex Gianasi

Executada em 12 de dezembro de 2026 sobre o estado local de `P:\Portifolio`. O Git estava em `3a81272`, com o trabalho de Contato, Serviços e outras alterações já presentes antes da auditoria. A fotografia de trabalho inclui arquivos untracked para distinguir essa base de uma checkout limpa.

<a id="portfolio-11-0-00-leia-me-leitura"></a>

#### Leitura

| Documento | Uso |
|---|---|
| [01 · Resumo executivo](#portfolio-11-0-01-resumo-executivo) | Resultado, riscos imediatos e notas principais |
| [02 · Inventário](#portfolio-11-0-02-inventario-da-aplicacao) | Rotas, dados, componentes e integrações |
| [03 · Relatório completo](#portfolio-11-0-03-relatorio-completo) | Resultado por fluxo e cobertura |
| [04 · UI e UX](#portfolio-11-0-04-ui-ux) | Hierarquia, consistência e descoberta |
| [05 · Desktop](#portfolio-11-0-05-responsividade-desktop) | Dobras, notebooks, desktop e ultrawide |
| [06 · Mobile](#portfolio-11-0-06-responsividade-mobile) | Resoluções, toque, formulários e nota |
| [07 · Tablet](#portfolio-11-0-07-responsividade-tablet) | Larguras intermediárias e paisagem |
| [08 · Movimento](#portfolio-11-0-08-animacoes-e-movimento) | Trajetória, cards, transições e movimento reduzido |
| [09 · Navegação](#portfolio-11-0-09-navegacao) | Menus, histórico, links e páginas de erro |
| [10 · Performance](#portfolio-11-0-10-performance) | Laboratório, cache, Lighthouse e assets |
| [11 · Acessibilidade](#portfolio-11-0-11-acessibilidade) | axe, WCAG, foco e reflow |
| [12 · Arquitetura](#portfolio-11-0-12-arquitetura-e-codigo) | Fluxo de build, dependências e importação |
| [13 · Segurança e privacidade](#portfolio-11-0-13-seguranca-e-privacidade) | Inspeção defensiva e limites do ambiente |
| [14 · SEO](#portfolio-11-0-14-seo) | Metadados, sitemap, 404 e configuração de release |
| [15 · Temas e idiomas](#portfolio-11-0-15-temas-e-internacionalizacao) | Preferências, contexto e tradução |
| [16 · Comercial](#portfolio-11-0-16-avaliacao-comercial) | Jornada de contratação |
| [17 · Recrutamento](#portfolio-11-0-17-avaliacao-recrutador) | Leitura em 15 s, 60 s e aprofundada |
| [18 · Backlog](#portfolio-11-0-18-backlog-de-problemas) | Problemas deduplicados, reprodução e evidências |
| [19 · Plano de correções](#portfolio-11-0-19-plano-de-correcoes) | Ordem, dependências e critérios de aceitação |
| [20 · Prontidão](#portfolio-11-0-20-prontidao-para-producao) | Notas ponderadas e 20 respostas do briefing |

<a id="portfolio-11-0-00-leia-me-evidências-e-dados"></a>

#### Evidências e dados

As [capturas](portfolio-11/evidences/screenshots) incluem a viewport e a página inteira em desktop para cada caminho aberto. O [índice por rota](portfolio-11/data/screenshot-index.json) aponta para os pares. Também há PNGs mobile, modais e estados de falha. O [índice de gravação](portfolio-11/data/recording-index.json) identifica o vídeo. Os [relatórios originais de Lighthouse](portfolio-11/evidences/lighthouse) são JSON. A [matriz](portfolio-11/data/responsive-matrix.csv), o [inventário HTML](portfolio-11/data/routes.json), o [axe](portfolio-11/data/axe.json), o [Playwright](portfolio-11/data/playwright.json), as [reproduções](portfolio-11/data/reproductions.json) e o [backlog estruturado](portfolio-11/data/issues.json) permitem conferir cada análise.

A matriz carrega o build em Edge com tema escuro e movimento reduzido. As verificações direcionadas usam também tema claro, movimento normal, outros motores e emulação. Cenários de falha do runner são mantidos como diagnóstico inicial. As reproduções direcionadas determinam se o registro representa um defeito do produto. Os scripts em [scripts](portfolio-11/scripts) usam o servidor em `127.0.0.1:4597`. Os testes existentes gerenciam uma segunda instância na porta 4587. O axe e o Lighthouse foram instalados em diretório temporário do Windows, fora das dependências do projeto.

Os [hashes iniciais](portfolio-11/data/git-before.json) e [finais](portfolio-11/data/git-after.json) registram arquivos versionados e untracked fora desta pasta. O estado da importação foi consultado com o comando existente. O build reconstituiu os artefatos ignorados `dist/` e `.prerender/`. Os originais em `uploads/` serviram como fonte somente leitura. A publicação, o commit, o push e o envio real dos formulários ficaram fora da execução.

<a id="portfolio-11-0-01-resumo-executivo"></a>

### 11.0 · 01 · Resumo executivo

**READY WITH MAJOR IMPROVEMENTS · 7,74/10.** Há condições para demonstração local e revisão. A divulgação profissional deve aguardar correção dos três achados de prioridade alta e validação no ambiente final.

- **O maior problema está no menu móvel.** O WebKit emulado como iPhone fecha o menu antes de abrir Contato, Serviços ou Contact. Na mesma renderização, o rodapé e o teclado continuam funcionando. É o primeiro problema a corrigir.
- **A prova comercial e profissional já existe.** HS Imãs é um caso real com site e código públicos. As demos são identificadas. Contato distingue orçamento, vaga e outros assuntos. Preço de card e detalhe coincidiu nas 22 comparações PT/EN.
- **Tablet e rede lenta revelaram defeitos.** Habilidades permite até 11 px de rolagem horizontal. Em larguras específicas, o mascote cobre controles. No laboratório móvel, Projetos passou de 3 s e Bella Massa de 5 s em LCP frio. Trajetória e Serviços ficaram abaixo de 90 em Performance Lighthouse.
- **O acesso exige revisão específica.** O rótulo visível “Interagir” não integra o nome acessível da prévia mobile nos três diálogos de projetos. Busca sem acento perde HS Imãs. Troca de idioma perde o contexto de orçamento.

| Dimensão prioritária | Nota |
|---|---:|
| Desktop | 8,5 |
| Mobile | 7,0 |
| Animações | 7,5 |
| Técnica | 7,43 |
| Comercial | 8,0 |
| Recrutamento | 8,0 |

**Cobertura.** 56 arquivos HTML encontrados e testados, além de dois endereços de erro. 26 dimensões obrigatórias, 2.048 medições com faixas e reflow, 47 testes de navegador, quatro de importação, 39 análises axe e seis relatórios Lighthouse. [Relatório completo](#portfolio-11-0-03-relatorio-completo)

**Backlog.** P0 0 · P1 3 · P2 7 · P3 2 · P4 3. Zero achados críticos no escopo auditado não confirma ausência de problemas no ambiente final. O host, os cabeçalhos, a entrega real por EmailJS e aparelhos físicos permanecem como critérios de aceite. [Backlog](#portfolio-11-0-18-backlog-de-problemas) · [Plano](#portfolio-11-0-19-plano-de-correcoes)

<a id="portfolio-11-0-02-inventario-da-aplicacao"></a>

### 11.0 · 02 · Inventário da aplicação

O build gera **56 arquivos HTML**. São 50 URLs indexáveis previstas no sitemap configurado, dois aliases de Serviços, duas páginas de erro e duas demos independentes. O navegador abriu os 56 arquivos pelas suas URLs, além de dois endereços inexistentes usados para validar a resposta 404.

| Família | Português | Inglês | Total HTML |
|---|---|---|---:|
| Home | `/` | `/en.html` | 2 |
| Sobre | `/sobre/` | `/en/about/` | 2 |
| Trajetória | `/sobre/trajetoria/` | `/en/about/journey/` | 2 |
| Catálogo de projetos | `/projetos/` | `/en/projects/` | 2 |
| Estudos de caso | `/projetos/:slug/`, `/projetos/:slug/tecnica/` | `/en/projects/:slug/`, `/en/projects/:slug/technical/` | 12 |
| Habilidades | `/habilidades/`, `/habilidades/soft-skills/` | `/en/skills/`, `/en/skills/soft-skills/` | 4 |
| Serviços | `/servicos/`, `/servicos.html` | `/en/services/`, `/services.html` | 4 |
| Serviço individual | `/servicos/:slug/` | `/en/services/:slug/` | 22 |
| Contato | `/contato/` | `/en/contact/` | 2 |
| 404 | `/404.html` | `/en/404.html` | 2 |
| Demos | `/projects/padaria/`, `/projects/odontoflow/` | As demos têm conteúdo próprio em PT | 2 |

Os slugs de projetos são `hs-imas`, `odontoflow` e `bella-massa`. Os de serviços são `landing-pages`, `sites-institucionais`, `catalogos-digitais`, `portfolios`, `lojas-virtuais`, `agentes-ia`, `agendamento`, `automacoes`, `sistemas-personalizados`, `odontoflow` e `manutencao`. Os pares por idioma e os títulos dos documentos estão no [inventário DOM e HTTP](portfolio-11/data/routes.json).

| Área | Componentes e interações |
|---|---|
| Compartilhada | `App`, header, dropdowns Sobre/Projetos/Habilidades, menu mobile, skip link, rodapé, mascote, tema, idioma e loader de 800 ms em reload |
| Home | Hero, download de CV, links sociais, LogoLoop com hover e teclado, filtros dos três destaques, Sobre, resumo de competências e de serviços, CTA Contato |
| Trajetória | Dez capítulos, índice, hashes, leitura, scroll por gesto, roda, teclado e touch, progresso, iluminação WebGL e alternativa |
| Projetos | Busca, ordenação, grupos, categoria, tecnologia, status, tipo, flip, expansão, anterior/próximo, abas de perspectiva, galeria, zoom e iframe mobile sob demanda |
| Habilidades | Alternância hard/soft com URL, níveis de uso, detalhes de competências, evidências relacionadas, roadmap e IA |
| Serviços | Filtros, seis cards iniciais e expansão para 11, flip, detalhes compactos com abas, três planos, comparação, processo, FAQ, formulário opcional e CTA |
| Contato | Três intenções, rascunhos, links de contexto, EmailJS, área de transferência, currículo e canais diretos |
| Demos | Bella Massa é export Next.js revisado. OdontoFlow é uma entrada React/Vite com horários simulados. HS Imãs aponta para o site público externo |

<a id="portfolio-11-0-02-inventario-da-aplicacao-arquivos-responsáveis"></a>

#### Arquivos responsáveis

- Rotas, títulos e SSR. [site-metadata.ts](../../src/site-metadata.ts), [prerender.tsx](../../src/prerender.tsx), [render.mjs](../../scripts/render.mjs) e [vite.config.ts](../../vite.config.ts)
- Conteúdo, projetos e catálogo comercial. [content.ts](../../src/content.ts), [portfolio-projects.ts](../../src/portfolio-projects.ts), [commercial.ts](../../src/commercial.ts), [service-details.ts](../../src/service-details.ts) e [skills-content.ts](../../src/skills-content.ts)
- Navegação, preferências e movimento. [App.tsx](../../src/App.tsx), [home-navigation.ts](../../src/home-navigation.ts), [theme.ts](../../src/theme.ts), [motion.ts](../../src/motion.ts) e [journey-stage.ts](../../src/journey-stage.ts)
- Envio e catálogo privado. [interactive.tsx](../../src/interactive.tsx), [contact-intent.ts](../../src/contact-intent.ts), [projects.mjs](../../scripts/projects.mjs) e [project-import.mjs](../../scripts/project-import.mjs)
- Assets públicos incluem imagens próprias e capas, fontes Inter e Plus Jakarta Sans, SVGs, export da padaria e PDF de currículo. O inventário de mídia e seu peso está em [assets.json](portfolio-11/data/assets.json).

<a id="portfolio-11-0-03-relatorio-completo"></a>

### 11.0 · 03 · Relatório integrado de testes

<a id="portfolio-11-0-03-relatorio-completo-leitura-dos-resultados"></a>

#### Leitura dos resultados

“Aprovado” se refere ao fluxo observado. “Reprovado” indica um comportamento quebrado de acordo com a expectativa, com reprodução ligada ao backlog. “Parcial” indica cobertura ou resultado misto. “Identificado por código” é um diagnóstico estático. “Pendente” marca infraestrutura, teste manual ou estado fora da amostra.

| Evidência | Executado | Resultado |
|---|---:|---|
| Build, lint, typecheck | 3 validações | Aprovados |
| Playwright existente em Edge | 47 casos | 47 aprovados, 0 reprovados, 0 flaky, 0 pulados |
| Importação existente | 4 casos | 4 aprovados |
| Inventário do build | 56 HTML + 2 URLs ausentes | 56 respostas 200 e 2 respostas 404 esperadas. A resposta para URL EN ausente veio em PT |
| Links internos distintos | 58 | Nenhum destino HTTP quebrado detectado e nenhum fragmento estático ausente na amostra |
| Matriz | 1.508 combinações das 26 resoluções obrigatórias, 480 varreduras e 60 reflows | 2.048 medições, com excesso horizontal localizado em Habilidades |
| Cenários novos instrumentados | 81 tentativas iniciais, além de dois lançamentos inicialmente indisponíveis | 64 aprovações e 17 alertas iniciais. Retestes distinguiram defeitos e seletor ambíguo. Chromium e Chrome Dev foram usados na rodada complementar |
| Axe | 39 análises | 32 sem achados da ferramenta, 7 com achados agrupados em três regras |
| Lighthouse e CDP | 6 auditorias e 40 navegações | Duas rotas abaixo de 90 em Performance LH. Cache/rede lenta foram quantificados |
| Evidência visual | 202 PNGs, um WebM e um trace Playwright | 58 caminhos com página inteira e primeira viewport em desktop, além de capturas mobile, estados interativos, cinco pontos de expansão e defeitos |

A rodada ampliada conservou logs brutos. Dez alertas iniciais WebKit apontavam menu, quatro apontavam consulta sem acento, dois eram de troca de documento em 404 e um era do seletor genérico do próprio teste de hover. O reteste executou filtros com o seletor correto, capturou os três formulários EN e verificou que a preferência clara permaneceu depois da troca. [Logs iniciais](portfolio-11/data/interaction-tests.json) · [Retestes](portfolio-11/data/reproductions.json) · [Registro agregado](portfolio-11/data/test-results.json)

<a id="portfolio-11-0-03-relatorio-completo-resultado-por-página"></a>

#### Resultado por página

| Página ou fluxo | Estado | Evidência |
|---|---|---|
| Home | Aprovado em Edge para destaque, primeira dobra desktop, CTA e LogoLoop. Touch no menu falha em WebKit | Suíte, matriz e reteste |
| Sobre | Aprovado em saídas por teclado/desktop. Navegação mobile herda falha do header em WebKit | URLs observadas e capturas |
| Trajetória | Aprovada para dez capítulos, índice, 2 s aproximados, back/forward, leitura e movimento reduzido. Desempenho parcial | Suíte, gravação e Lighthouse 77 |
| Projetos | Filtros individuais e combinados, ordenação, ausência de resultados e restauração de estado aprovados. Reprovado para nomes sem diacrítico | Reteste por query e lista de cards |
| Três estudos de caso | Frente, verso, abertura, cinco pontos da expansão, ESC durante reabertura e retorno de foco verificados. Rótulo de prévia reprovado no axe | Sequências dos três slugs e dados de movimento |
| Habilidades | Alternância, URL, teclado e histórico aprovados. Excesso horizontal reprovado na faixa intermediária | Matriz e teste do pseudoelemento |
| Serviços | 11 cards, dois temas e línguas, preços consistentes nas 22 comparações, abas e fechamento aprovados. Performance e sobreposição do mascote em tablet parciais | Suite, comparação e hit test |
| Contato | Redesign ativo, prefill, rascunhos, cópia e estados EmailJS interceptados aprovados. Troca de idioma perde contexto | Suíte e captura |
| 404 | Erro HTTP e retorno disponíveis. Fallback EN e skip link na URL inválida parciais | HTTP, axe e reteste de foco |
| OdontoFlow | Demo abriu. Seleção de dia/hora e confirmação da simulação aprovadas | [Captura](portfolio-11/evidences/screenshots/odontoflow-agendamento-simulado.png) |
| Bella Massa | Demo abriu com loader, avaliações e navegação verificadas. Carregamento móvel frio abaixo do alvo | Playwright e CDP |

O Edge foi usado no lote completo. Firefox 159 desktop passou nos 12 smoke tests de rota. Playwright Chromium 159, Chrome Dev 161 e Firefox com touch passaram nos fluxos direcionados após instalação. WebKit 27.2 executou o perfil iPhone 13 e reproduziu o defeito. Nenhum navegador foi apresentado como aparelho físico.

<a id="portfolio-11-0-03-relatorio-completo-famílias-pendentes"></a>

#### Famílias pendentes

1. Safari iOS e iPadOS físicos e Chrome Android físico, incluindo teclado nativo e safe areas.
2. NVDA, VoiceOver, comando por voz e modo de contraste alto em dispositivo.
3. Pinça/zoom nativo, orientação e interações simultâneas em aparelhos.
4. INP de campo, CPU/GPU de aparelho e validação real de frame pacing.
5. HTTP/HTTPS, CSP, redirects e erro localizado no host de produção.
6. Entrega EmailJS, limites da conta, recepção WhatsApp e serviços externos autenticados.
7. Indexação real, visualização social por plataforma e direitos/formalidade dos ativos de marca.

A conferência de fontes e dados preexistentes usa hashes Git antes/depois. [Inventário](portfolio-11/data/routes.json) · [Comparação de integridade](portfolio-11/data/integrity.json) · [Prontidão](#portfolio-11-0-20-prontidao-para-producao)

<a id="portfolio-11-0-04-ui-ux"></a>

### 11.0 · 04 · Interface e experiência

| Página | O que ajuda a tarefa | Onde a apresentação atrasa ou confunde |
|---|---|---|
| Home | Nome, cargo, projetos e currículo visíveis já na primeira tela a 390 px. Roxo, contornos e tipografia estabelecem a marca. | Os dois CTAs se empilham e o personagem usa boa parte da dobra em 390 px. A versão de 1878 × 921 foi testada pela suíte com o LogoLoop fechando a dobra. O comportamento em outras alturas aparece na matriz. |
| Sobre | Narrativa acessível numa página curta, com ilustração e identidade compartilhada. | O destino Sobre no header exige distinguir “Sobre mim” de “Minha trajetória”. Os textos poderiam explicar o que o visitante ganha em cada destino. |
| Trajetória | A imagem muda de acordo com o capítulo. Índice e versão de leitura ajudam a retomar a história. | No touch, ler o conteúdo de um capítulo longo e só depois passar ao próximo exige entender um limite sem scrollbar. O indicador de capítulo mostra posição, mas não a mudança entre rolar conteúdo e avançar. |
| Projetos | Três cards de materiais distintos, com projeto real e demos sinalizados. Busca e ordenação próximas do conteúdo. | Parte técnica, botão de girar e “Saiba mais” competem em descobribilidade. No mobile, o primeiro card aparece depois de título, parágrafo, grupos e filtros. “Projetos” no header leva à Home e o catálogo fica no dropdown “Portfólio”. |
| Estudos de caso | A versão comercial explica aplicação e CTAs. A técnica expõe decisões e stack. Links públicos dão substância ao estudo de HS Imãs. | O fluxo alterna entre janela e página, com rótulos que precisam ensinar a distinção. O nome do controle de prévia em diálogos diverge da legenda visível. |
| Habilidades | Seletor claro, níveis diferentes e vínculos com casos. O roteiro de estudo evita tratar toda tecnologia como domínio profissional. | A abertura usa título abstrato e repete a CTA de perspectivas antes do controle segmentado. Competências “aplicadas” sem vínculo específico ao artefato tomam tempo de verificação. |
| Serviços | A CTA de orçamento aparece antes do personagem. Preço, entrega, plano, FAQ e processos oferecem caminhos para pessoas leigas. | Dois parágrafos introdutórios têm função parecida e empurram a vitrine para baixo. Catálogo com flip mais modal dá profundidade, mas exige interação para ver condições que influenciam a decisão. |
| Contato | Melhor distinção entre orçamento, vaga e outros assuntos. O CTA de salto e os canais diretos reduzem o caminho de conversão. | No mobile a lista de canais fica depois do formulário. O mascote fixo pode interceptar outros alvos em posições específicas. Trocar o idioma de um orçamento perde o assunto. |
| Erros e demos | Identidade reconhecível, links de retorno e simulações identificadas. | O caminho 404 em inglês no preview perde o idioma. Convém esclarecer cedo a simulação nas demos abertas diretamente, além do aviso de rodapé ou da confirmação. |

<a id="portfolio-11-0-04-ui-ux-sistema-visual"></a>

#### Sistema visual

Há uma identidade comum de tipografia, marca, cor e ilustração. Os botões, badges e cards aparecem em variações independentes por rota. `design-tokens.css` define superfícies, estados e movimento. CSS de Habilidades e de casos ancora cores adicionais legítimas por contexto, mas implementações paralelas de superfícies, raios, seletores e reflexos aumentam o custo de calibrar acessibilidade e mudança de tema. O footer escuro no tema claro mantém contraste e funciona como fechamento visual. As demos têm identidade própria.

O detector Impeccable sinalizou gradientes tipográficos e nomes das animações de wobble. Aberturas de Contato e Home usam o gradiente para destacar uma palavra ou o sobrenome. Isso é linguagem visual deliberada e não foi registrado como falha. O custo do movimento foi avaliado separadamente com duração, fallback e Lighthouse. [Tokens](../../src/design-tokens.css) · [saída do detector](portfolio-11/data/impeccable.json)

**Evidência examinada** · [Home 390 px](portfolio-11/evidences/screenshots/home-390x844-dark-viewport.png) · [Trajetória 390 px](portfolio-11/evidences/screenshots/sobre-trajetoria-390x844-dark-viewport.png) · [Projetos 390 px](portfolio-11/evidences/screenshots/projetos-390x844-dark-viewport.png) · [Habilidades desktop](portfolio-11/evidences/screenshots/habilidades-1440x900-dark-viewport.png) · [Serviços 390 px](portfolio-11/evidences/screenshots/servicos-390x844-dark-viewport.png) · [Contato 390 px](portfolio-11/evidences/screenshots/contato-390x844-dark-viewport.png)

<a id="portfolio-11-0-05-responsividade-desktop"></a>

### 11.0 · 05 · Responsividade em desktop

A matriz cobre notebooks de 1280 × 720, 1366 × 768 e 1440 × 900. Inclui desktops de 1600 × 900, 1920 × 1080, 2560 × 1440 e 3840 × 2160 e ultrawides de 2560 × 1080 e 3440 × 1440. Foram usadas viewports em pixels CSS, Edge e o build estático. [Matriz](portfolio-11/data/responsive-matrix.csv)

| Verificação | Resultado |
|---|---|
| Primeira dobra | O LogoLoop termina na altura da viewport nos exemplos de grade desktop. Projetos começa 29–32 px abaixo em 1280, 1440, 1920 e 3840. |
| Contêiner | O espaço lateral cresce em ultrawide e a leitura permanece centrada. Contato usa duas colunas. |
| Projeto expandido | 1.152 px em 1.440 px, equivalente a 80%. Os três casos devolveram o foco ao card. |
| Serviços | 11 cards com duas faces verificadas. A suíte checou altura mínima de 44 px nos botões e ausência de scrollbar. |
| Reflow | Habilidades permite rolagem horizontal perto de 1.200 px. O problema some nos desktops maiores medidos. |
| Foco | Skip link chega ao main nas páginas principais. Nas URLs desconhecidas, troca de documento. Prévia de projeto tem divergência entre rótulo visível e nome acessível. |

**Nota 8,5/10.** Boa largura de leitura e hierarquia na primeira dobra. Os menus em duas funções, camadas de interação e foco em páginas de erro merecem ajuste. [Home](portfolio-11/evidences/screenshots/home-1440x900-dark-viewport.png) · [Habilidades](portfolio-11/evidences/screenshots/habilidades-1440x900-dark-viewport.png) · [Contato](portfolio-11/evidences/screenshots/contato-1440x900-dark-viewport.png)

<a id="portfolio-11-0-06-responsividade-mobile"></a>

### 11.0 · 06 · Responsividade mobile

Retrato em **320 × 568, 360 × 640, 360 × 800, 375 × 667, 375 × 812, 390 × 844, 393 × 852, 412 × 915, 414 × 896 e 430 × 932**. Paisagem em **667 × 375, 844 × 390 e 932 × 430**. A matriz dimensional usa Edge. Testes de toque usaram Edge e Chromium em perfil Pixel 7, Firefox com touch emulado e WebKit com perfil iPhone 13. [Matriz completa](portfolio-11/data/responsive-matrix.csv) · [Retestes](portfolio-11/data/reproductions.json)

| Página | 320 | 360 | 390 | 430 | Tablet |
|---|---|---|---|---|---|
| Home | Reflow adequado | Reflow adequado | Hero e CV cabem | Reflow adequado | Grade muda por largura |
| Trajetória | Reflow em leitura | Touch pode rolar dentro do capítulo | Índice e leitura | Reflow em leitura | Paisagem reduz altura útil |
| Projetos | Reflow adequado | Mascote sobre controle EN a 360 × 640 | Filtros cabem | Reflow adequado | Sem excesso medido |
| Habilidades | Reflow adequado | Reflow adequado | Reflow adequado | Reflow adequado | Excesso de 8–11 px |
| Serviços | Duas faces dos 11 cards aprovadas | Reflow adequado | Expandir e fechar testados | Reflow adequado | Mascote intercepta flip a 820 × 1180 |
| Contato | Reflow adequado | Reflow adequado | Intenções e estados testados | Reflow adequado | Canais se reorganizam |

O **menu WebKit é uma falha transversal**. Tocar Contato fecha o menu e deixa o visitante na origem. Teclado e rodapé abriram a página. A confirmação em iPhone físico é necessária antes de encerrar o ticket. [Menu aberto](portfolio-11/evidences/screenshots/AUD-NAV-001-webkit-menu-aberto.png) · [Após toque](portfolio-11/evidences/screenshots/AUD-NAV-001-webkit-apos-toque.png)

Projetos e Serviços têm alvos parcialmente cobertos pelo mascote em tamanhos específicos. A rolagem permite contornar. Contato preserva rascunhos e dá feedback, mas o WhatsApp de acesso direto fica depois do formulário. Nas demos o agendamento de OdontoFlow funcionou como simulação e os testes da Bella Massa verificaram avaliações e carregamento.

O reflow foi executado nas larguras equivalentes a 100%, 125%, 150%, 200% e 400% sobre 1280 px. Zoom nativo, pinça, teclado virtual físico, safe area e VoiceOver real permanecem pendentes.

**Nota 7,0/10.** A geometria funciona nas principais larguras. O toque em WebKit interrompe a navegação principal e a rede emulada expõe o peso do catálogo e da padaria. [Performance](#portfolio-11-0-10-performance) · [Projetos](portfolio-11/evidences/screenshots/projetos-390x844-dark-viewport.png) · [Contato](portfolio-11/evidences/screenshots/contato-390x844-dark-full.png)

<a id="portfolio-11-0-07-responsividade-tablet"></a>

### 11.0 · 07 · Responsividade em tablet

| Viewport | Resultado observado |
|---|---|
| 768 × 1024 | A composição se reorganiza. Hard e Soft Skills excedem 8 px nos dois idiomas. |
| 820 × 1180 | Habilidades excede 8 px. O mascote intercepta o centro do flip de Sites Institucionais. As duas faces dos 11 serviços em inglês passaram na suíte. |
| 1024 × 768 | Habilidades excede 11 px. Paisagem reduz a altura útil para ler capítulos. |
| 1024 × 1366 | Habilidades excede 11 px. A altura extra beneficia a trajetória. |

Serviços e Contato reorganizam a distribuição sem excesso horizontal medido. Em Habilidades o scrollX chegou a 11 a 1024 px e o excesso também apareceu a 844 e 932 px em paisagem. [Observações](portfolio-11/data/responsive-observations.json) · [Diagnóstico](portfolio-11/data/targeted-retests.json)

**Nota 7,5/10.** A interface se mantém legível. Overflow e sobreposição de alvos merecem correção antes de validar um iPad físico. [Imagem em 1024](portfolio-11/evidences/screenshots/AUD-MOB-001-hard-skills-1024.png) · [Mascote em 820](portfolio-11/evidences/screenshots/AUD-MOB-002-mascote-820.png)

<a id="portfolio-11-0-08-animacoes-e-movimento"></a>

### 11.0 · 08 · Animações e movimento

| Família | Evidência | Julgamento |
|---|---|---|
| Loader global | Playwright confirmou 800 ms a cada reload, saída após hidratação e ausência de loader na página de Serviços. | O limiar é observável. Separe tempo de recepção do documento e atraso percebido da cobertura em cenários lentos. |
| Home e LogoLoop | Pausa por hover, drag, teclado e toque na suíte. A revelação funciona nos dois sentidos e cede ao foco e ao movimento reduzido. | Funcional, mas o hover do carrossel por si só é pouco descobrível para quem toca a tela. Variação tipográfica e ambientação agregam pouco depois do primeiro contato. |
| Trajetória | Dez hashes visitados. Roda avança um capítulo. Os testes verificam inércia, volta, PageUp, leitura e troca da preferência durante a sessão. | Ajuda a contar a história no desktop. Onde o texto excede a altura, o gesto primeiro rola o capítulo e só avança depois. É uma escolha funcional com custo de descoberta no touch. |
| Projetos | Frente e verso foram inspecionados nos três cards. Cinco instantes da transição de cada item capturados. A estrutura passou de 358 para 1.152 px em 1.440 px, com `clip` e conteúdo oculto durante a expansão. | A separação entre expansão e revelação corrige a sobreposição estrutural. O conteúdo aparece na fase posterior, por isso o quadro de 100% da expansão ainda tem hero oculto. |
| Serviços | Teclado nas duas faces dos 11 cards, inclusive 320/820/1440. Modal em sequência separada, fechamento por clique externo e retorno ao foco na suíte. | A vitrine tem alto custo de interação quando card e diálogo acumulam tarefas similares. Reserve os efeitos mais longos para abertura intencional. |
| Contato | Intenções, rascunhos e retorno do controle após falha testados. Fade de campos e mudança de altura estão isolados na página. | A animação indica troca de contexto. Campos não dependem de blur, e o estado permanece utilizável com redução de movimento. |
| Mascote, fundo e pointer motion | O mascote abre painel acessível com teclado. O fundo WebGL tem listener de visibilidade e tratamento de perda/restauração do contexto. | A frequência de efeitos simultâneos é mais relevante para dispositivos lentos do que para o aspecto visual. Diagnóstico de contenda na [performance](#portfolio-11-0-10-performance). |

As transições do projeto foram congeladas pelo Web Animations API durante a captura. O teste mede a fase estrutural, não a composição do projeto enquanto ela está oculta. Os três casos também foram abertos, fechados por Escape e fechados durante reabertura. A amostra foi feita com o build no Edge. [Medições por fase](portfolio-11/data/motion-samples.json) · [HS 0%](portfolio-11/evidences/screenshots/hs-imas-expand-0.png) · [25%](portfolio-11/evidences/screenshots/hs-imas-expand-25.png) · [50%](portfolio-11/evidences/screenshots/hs-imas-expand-50.png) · [75%](portfolio-11/evidences/screenshots/hs-imas-expand-75.png) · [100%](portfolio-11/evidences/screenshots/hs-imas-expand-100.png)

**Prioridade.** Ajustar custo do movimento em Trajetória e Serviços, manter controles de leitura e movimento reduzido e testar em aparelho físico. Gravação real do trajeto entre capítulos e da expansão disponível no [índice](portfolio-11/data/recording-index.json). GPU, frames perdidos em aparelho físico e degradação sob bateria econômica permanecem sem medição.

<a id="portfolio-11-0-09-navegacao"></a>

### 11.0 · 09 · Navegação

- Edge e Firefox desktop abriram Contato a partir das páginas principais, casos, visões técnicas e serviço individual. Teclado, Escape, abas e histórico foram cobertos pela suíte. [Playwright](portfolio-11/data/playwright.json)
- Edge e Chromium em perfil móvel navegaram por toque, clique, teclado e rodapé. No WebKit, dez origens falharam em clique. O reteste isolado reproduziu o toque em Contato, Serviços e Contact. O foco sai de Início com relatedTarget nulo, o header fecha e o clique não termina no link. Enter e rodapé abriram a página. Firefox com touch oscilou na primeira prova e passou nos três retestes direcionados. [Eventos](portfolio-11/data/reproductions.json) · [Retestes](portfolio-11/data/targeted-retests.json)
- Foram validados 58 destinos locais distintos extraídos de links e zero fragmentos estáticos ausentes no conjunto observado. O currículo integra o build. O site HS Imãs e os repositórios públicos de HS Imãs e Bella Massa estavam acessíveis. LinkedIn e Instagram ficaram inconclusivos porque a ferramenta de consulta não abriu os perfis. Titularidade das contas e recebimento de WhatsApp ficaram fora do teste. [Links internos](portfolio-11/data/link-checks.json) · [HS Imãs](https://www.hsimas.com/) · [Repositório HS](https://github.com/AlexsanderGianasi/HsImas--Concluido-) · [Repositório Bella Massa](https://github.com/AlexsanderGianasi/Projeto-Padaria)
- O catálogo restaura filtros da sessão. A busca funciona com caixa e espaços, mas perde nomes sem acento. IA & Automação combinada com React retornou OdontoFlow. Limpar filtros repôs os três cards. Modal fechado volta ao card atual.
- Endereços inexistentes responderam 404. Sob /en/, a interface de erro veio em PT. Acionar o skip link mudou para /404.html#main e focou o main. O comportamento interrompeu a análise de dois cenários de teclado e foi reproduzido separadamente. [Reteste do erro](portfolio-11/data/reproductions.json)

O cabeçalho precisa separar fechamento por perda de foco e toque interno. O host final deve ser testado com fallback 404 por idioma. [Backlog](#portfolio-11-0-18-backlog-de-problemas)

<a id="portfolio-11-0-10-performance"></a>

### 11.0 · 10 · Performance e orçamento de carregamento

**Nota 6,5/10.** Foram feitas seis execuções Lighthouse 13.8 no Edge e 40 navegações com Performance API/CDP. O destino foi o preview do build no Windows 10, Xeon E5-2620 v3, cerca de 16 GiB de RAM. Entre as amostras havia outras coletas de auditoria. Tempos absolutos variam com contenda local. Use as duas amostras frias por rota no perfil 4× para verificar a consistência e repita isoladamente antes de estabelecer orçamentos de CI.

| Página | Performance LH | A11y | BP | SEO | LCP LH | TBT LH | LCP móvel 4× frio (ms) |
|---|---:|---:|---:|---:|---:|---:|---|
| Home | 96 | 100 | 100 | 100 | 1,66 s | 208 ms | 1676–1908 |
| Trajetória | 77 | 100 | 100 | 100 | 2,57 s | 866 ms | 2460–2588 |
| Projetos | 94 | 99 | 100 | 100 | 2,59 s | 200 ms | 3292–3496 |
| Habilidades | 92 | 100 | 100 | 100 | 1,52 s | 348 ms | 1660–1672 |
| Serviços | 86 | 100 | 100 | 100 | 2,19 s | 499 ms | 2088–2252 |
| Contato | 91 | 100 | 100 | 100 | 2,71 s | 266 ms | 2180–2204 |
| HS Imãs, caso local | — | — | — | — | — | — | 2000–2048 |
| OdontoFlow, demo | — | — | — | — | — | — | 1160–1260 |
| Bella Massa, demo | — | — | — | — | — | — | 5124–5244 |

Os relatórios completos incluem FCP, TBT, CLS, classificação do gargalo e breakdown da thread principal. FCP Lighthouse ficou entre aproximadamente 0,91 e 1,09 s. O maior CLS observado pelo CDP foi 0,0164. O perfil 4× usou 1,6 Mbit/s e 150 ms de latência simulados. Com cache quente, o LCP das nove rotas variou de 520 a 1248 ms. O perfil 6× usou 0,7 Mbit/s e 250 ms, com LCP frio de 3,89 s na Home, 4,23 s na Trajetória, 3,49 s em Serviços e 4,73 s em Contato. Duas medições desktop não emitiram LCP na janela de observação. INP de campo não foi medido. Event Timing de navegação passiva não substitui amostra de interação. [Dados CDP](portfolio-11/data/performance.json) · [Lighthouse](portfolio-11/evidences/lighthouse) · [Web Vitals](https://web.dev/articles/vitals)

<a id="portfolio-11-0-10-performance-assets-e-consumo"></a>

#### Assets e consumo

| Item | Tamanho observado | Diagnóstico |
|---|---:|---|
| Saída completa | 33,84 MB em 211 arquivos | 26,16 MB em PNG somados. É tamanho publicado em disco, distinto do transferido numa visita. |
| ai-original.png | 2,02 MB | Original editorial distribuído em public. As páginas usam variantes WebP da arte. |
| Padaria | PNGs individuais acima de 1,3 MB | Demo recebeu aproximadamente 4,50 MB de imagens em visita móvel fria de ambos os ensaios. 12 imagens renderizadas sem dimensões HTML explícitas. Ocupação CSS precisa ser conferida antes de atribuir CLS. |
| Duas imagens Bella Massa | 1,51 MB e 1,47 MB cada | Duplicatas byte a byte entre a exportação e a galeria de casos. Mantenha origem intacta e avalie derivados/outra saída autorizada. |
| JS de entrada e JSX runtime | 300,9 kB + 228,4 kB brutos | Aproximadamente 159,6 kB de JS codificado para páginas principais nas amostras frias, sem o chunk de raios. |
| CSS principal | 178,2 kB bruto | Compartilha estilos de várias famílias entre as rotas. |
| WOFF2 | 416,6 kB no build | Contém subconjuntos Unicode. O visitante carrega só parte. |

A primeira coleta de memória comparou hidratação inicial e nove ciclos de abertura/fechamento, com GC solicitado. O heap mudou de 2,09 MB para 4,46 MB e o número de documentos caiu de 4 para 2. O aumento deve ser separado de aquecimento inicial e assets primeiro usados em modal. Nenhuma conclusão de vazamento foi atribuída à série. O trace mostra uma abertura e fechamento. CPU/GPU física, frame pacing e telemetria de usuários não foram medidos. [Assets](portfolio-11/data/assets.json) · [Memória](portfolio-11/data/memory.json) · [Trace](portfolio-11/evidences/traces/project-open-close.zip)

<a id="portfolio-11-0-11-acessibilidade"></a>

### 11.0 · 11 · Acessibilidade

Meta WCAG 2.2 AA. Foram executadas **39 análises axe** em páginas principais, demos, dois temas, PT/EN e diálogos. Sete continham pelo menos um achado. Houve 38 entradas de verificação incompleta agregadas, normalmente dependentes de inspeção visual ou semântica. Os resultados cobrem os estados e regras executados. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Dados axe](portfolio-11/data/axe.json)

| Achado | Resultado |
|---|---|
| label-content-name-mismatch | Os três diálogos de projeto mostram “Interagir” no acionador de prévia mobile. O nome começa em “Testar versão mobile” e não inclui o texto visível. Afeta WCAG 2.5.3 e comando por voz. |
| heading-order | O catálogo alterna de h1 a h3 nos títulos dos cards sem h2 de coleção. Recomendação semântica do axe. |
| region | O skip link da página de erro fica fora dos landmarks. A navegação real revelou também troca de documento ao acioná-lo em URL desconhecida. |

Nas páginas principais, skip link chega ao main. As demos foram medidas separadamente. Teclado e suíte cobriram Escape, retorno de foco, abas, primeira opção de menu, faces ocultas com inert e aria-hidden e setas no formulário. O botão da face ativa recebe foco ao girar. Os cards de serviços verificados têm botões de pelo menos 44 px, uma meta de conforto distinta das exceções de WCAG 2.5.8.

Contraste não teve violação automática nos scans selecionados. Gradientes, contornos, hover e imagens exigem confirmação manual. Reflow equivalente a zoom registrou excesso em parte das larguras de Habilidades. Pinça, zoom nativo, NVDA, VoiceOver e contraste elevado em hardware permanecem pendentes.

<a id="portfolio-11-0-12-arquitetura-e-codigo"></a>

### 11.0 · 12 · Arquitetura e código

O build estático combina entradas React/Vite, SSR de HTML, hidratação e demos independentes. Rotas, projetos, traduções e preços têm configurações tipadas. A página de Contato e Serviços compartilham o mecanismo de envio. Os testes de importação verificaram catálogo privado, publicação idempotente, material sensível e build público sem dados privados.

| Eixo | Evidência e implicação |
|---|---|
| Acoplamento | App.tsx coordena header, catálogo, estudos de caso, CTA, renderização por rota e footer. A fronteira ampla produz JS/CSS comuns pesados. Uma divisão por família de página pode reduzir hidratação e transferência. |
| Componentes | O flip serve a projetos e serviços. As janelas têm durações, detalhes e layouts diferentes. As regressões de foco e movimento precisam ser testadas em ambas antes de compartilhar primitives. |
| Dados e URL | Tema e leitura usam localStorage. Filtros usam sessionStorage. Contexto de orçamento fica na URL e se perde na troca de idioma. |
| Fontes de verdade | Há aliases de Serviços e código legado de padaria ao lado da exportação ativa. O README chama /sobre/ de trajetória, apesar de existirem duas rotas. Documentar a fonte ativa ajuda quem retomar o projeto. |
| Dependências | Seis diretas de produção e 11 diretas de desenvolvimento na raiz. A exportação estática de Next.js tem cadeia de suprimento própria. O audit da raiz não cobre a origem dessa exportação. |
| Importação | Bella Massa aparece pronta e publicada, com 116 arquivos inventariados e zero marcados sensíveis. Os quatro testes usam fixtures. A origem privada ficou intacta. |

A arquitetura suporta novos itens por slug, dados e perspectivas. O catálogo foi medido com os três itens presentes. Fixtures verificam inclusão e colisão. Uma galeria pública muito maior, paginação e textos excepcionalmente longos ainda precisam de cenário próprio. [Git inicial](portfolio-11/data/git-before.json) · [Importação](portfolio-11/data/project-tests.txt) · [README](../../README.md)

<a id="portfolio-11-0-13-seguranca-e-privacidade"></a>

### 11.0 · 13 · Segurança e privacidade

A revisão defensiva usou código, build e navegação normal. O build contém catálogo público e demos estáticas. A verificação de importação confirmou isolamento de drafts e material privado em fixture. O inventário não detectou os originais de uploads na saída pública consultada.

| Eixo | Estado |
|---|---|
| Dependências do site | O audit npm da raiz em modo produção apontou zero avisos conhecidos no momento da consulta. |
| Dependências de desenvolvimento | Um aviso baixo em minimatch transitivo de lint e parser. A cadeia de ferramentas é separada do JavaScript distribuído. [Advisory](https://github.com/advisories/GHSA-3924-r96c-gp9w) |
| Separação de dados | Vite valida nomes e extensões privadas conhecidas e barra symlinks em public. Imports de originais e registros privados são impedidos no build. O importador exige registro e revisão. |
| Formulário | Validação nativa, conteúdo obrigatório, limites e um bloqueio concorrente por instância. A chave pública do SDK é usada no cliente. O bloqueio local não mede quota ou política de origem no provedor. |
| Fluxo de dados | Nome, e-mail, empresa opcional, motivo, assunto e mensagem seguem para EmailJS. Não há explicação de finalidade ou processador junto ao botão. Retenção, quota, política antiabuso e origem permitida dependem da conta. |
| Links e iframe | Links do portfólio em nova aba usam rel. A prévia tem referrer restrito, sandbox com scripts, mesma origem, formulários e popups. Rever o conjunto de permissões ao definir a política da publicação. |
| Hospedagem | A resposta do preview HTTP local não comprova HTTPS, CSP, frame-ancestors ou cabeçalhos do host. Teste as políticas no alvo escolhido. |

EmailJS foi interceptado para falha, sucesso e bloqueio de repetição durante envio. Entrega real, titularidade das contas e política da operação final ficaram fora da execução. A auditoria não reproduziu vulnerabilidades nem buscou acesso a terceiros. [Auditoria npm](portfolio-11/data/dependency-audit.json) · [Produção](portfolio-11/data/dependency-audit-prod.json) · [Headers locais](portfolio-11/data/targeted-retests.json) · [Configuração](../../vite.config.ts)

<a id="portfolio-11-0-14-seo"></a>

### 11.0 · 14 · SEO e publicação

Os 58 caminhos abertos exibiram título, descrição e um h1. A maioria das entradas do portfólio chega pré-renderizada, com idioma e conteúdo primário. Há Schema.org de pessoa, casos e trajetória. A página de erro e a configuração do destino final exigem atenção específica.

| Verificação | Build local padrão | Build isolado com SITE_URL |
|---|---|---|
| Canônica, hreflang e og:image absoluto | Ausentes | Presentes em Home, Contato, Trajetória, Serviços e casos examinados |
| Sitemap | Ausente | 50 entradas, sem aliases de Serviços e 404 |
| Aliases | /servicos.html e /services.html retornam 200 | Canônicas apontam às rotas preferidas |
| 404 | URL desconhecida retorna 404. Na versão EN o preview serviu conteúdo PT | O arquivo EN existe. Seleção de fallback e status dependem do host |
| Robots | Arquivo presente | Sitemap absoluto anunciado |
| Demos | Entradas independentes | Padaria preserva o prefixo de subdiretório. As duas demos ficam fora das 50 entradas |

A URL de teste foi example.invalid/portfolio, usada exclusivamente para gerar HTML local. A publicação ainda precisa confirmar domínio definitivo, hreflang recíproco, previews sociais e HTTP real. Lighthouse SEO local não verifica as condições finais no host. [Cabeças configuradas](portfolio-11/data/configured-seo.json) · [Inventário padrão](portfolio-11/data/routes.json) · [Gerador](../../scripts/render.mjs)

<a id="portfolio-11-0-15-temas-e-internacionalizacao"></a>

### 11.0 · 15 · Temas e idiomas

PT-BR é a entrada padrão. EN está disponível nas famílias do portfólio e nas duas visões de projeto. A preferência de tema segue o sistema de início, persiste no navegador e pode ser restaurada ao sistema pelo rodapé. A suíte testou a preferência em rotas diferentes e após reload.

| Área | Resultado |
|---|---|
| Aparência | Superfícies, campos e texto mudam coerentemente. Rodapé escuro e marcas dos projetos preservam identidade. |
| Conteúdo | As duas demos independentes têm interface própria em PT, inclusive abertas por casos EN. |
| Orçamento | Contato PT selecionou Essencial por query. Trocar para EN perdeu a seleção. A mesma query em EN selecionou Essential. Tema claro permaneceu. |
| Erros | O arquivo EN é traduzido. URL inexistente sob /en/ no preview recebeu PT, e o skip link abriu o 404 PT. |
| Imagem | A ilustração de Contato contém rótulos incorporados em PT e é reutilizada em EN. A interface traduzida opera independentemente. |

ChatGPT, Claude e Codex aparecem na arte raster e em conteúdo tecnológico. A inspeção mostrou nomes legíveis e símbolos distintos. Fidelidade formal de marca e direitos das ilustrações ficaram fora da certificação. [Tema e fallback](../../src/theme.ts) · [Contato EN](portfolio-11/evidences/screenshots/en-contact-1440x900-dark-viewport.png) · [Perda de contexto](portfolio-11/evidences/screenshots/AUD-I18N-001-orcamento-ao-trocar-idioma.png)

<a id="portfolio-11-0-16-avaliacao-comercial"></a>

### 11.0 · 16 · Avaliação comercial

**Nota 8,0/10.** O visitante entende que pode contratar uma presença na web, uma integração ou automação. A vitrine cobre pequenos pedidos e planos mais amplos. O percurso de orçamento demonstra intenção comercial e preserva contexto até Contato. A falha de toque no menu reduz confiança no primeiro contato para visitantes de iPhone.

| Etapa simulada | Avaliação |
|---|---|
| Entender a oferta | Home e Serviços explicam a proposta. O primeiro parágrafo de Serviços cobre muitos segmentos e a segunda mensagem repete parte do raciocínio. |
| Comparar | 11 cards, páginas individuais e modal oferecem benefícios e entregáveis. As duas faces não tiveram rolagem interna. 22 comparações de preço entre frente e detalhe passaram em PT/EN. |
| Entender o investimento | Essencial R$ 1.290 + R$ 199/mês, Profissional R$ 1.690 + R$ 300/mês, Personalizado R$ 2.990 + R$ 599/mês em ambas as línguas. O texto marca mensalidade sugerida e condições de proposta. O comercial está centralizado e a lista de campanhas está vazia. |
| Ver prova | HS Imãs tem site público. OdontoFlow e Bella Massa são demos diferenciadas. As avaliações de Bella Massa são ilustrativas. |
| Pedir orçamento | CTAs de serviço, projeto e plano foram verificados. A demo de OdontoFlow confirmou explicitamente que a consulta não foi marcada. WhatsApp está configurado e a entrega de e-mail foi interceptada. |

Dê prioridade ao toque no menu, preserve assunto no seletor de idioma e mostre informação essencial de escopo cedo nos cards. Prazos, limites e expectativas de manutenção devem continuar sujeitos a proposta quando ainda não confirmados. O contato direto deve estar visível antes de exigir leitura longa em dispositivos pequenos. [Preços e retestes](portfolio-11/data/reproductions.json) · [Catálogo](portfolio-11/evidences/screenshots/servicos-390x844-dark-full.png)

<a id="portfolio-11-0-17-avaliacao-recrutador"></a>

### 11.0 · 17 · Avaliação para recrutamento

**Nota 8,0/10.** A identidade e o foco Front-End são entendidos rapidamente. O currículo, os repositórios e o estudo de um cliente real sustentam uma avaliação inicial. A força das evidências varia entre competências. Esta é uma simulação editorial de leitura, sem atribuir tempo a usuários reais.

| Janela | O que o recrutador encontra | Fricção |
|---|---|---|
| 15 s | Nome, cargo, currículo, GitHub e entrada para projetos na Home. | O grande personagem compete com a primeira amostra em tela pequena. |
| 60 s | HS Imãs como cliente real e duas demos identificadas. Pode abrir caso e trocar para visão técnica. | “Projetos” no header aponta aos destaques. O catálogo exige descobrir “Portfólio” no dropdown. Demos fornecem evidência de interface, com escopo simulado declarado. |
| Aprofundada | Casos separam descrição comercial, decisões técnicas, arquitetura e demonstração. Habilidades distingue aplicado, prático, aprofundamento e fundamentos. | Falta a ligação precisa entre parte do projeto, responsabilidade individual e evidência para algumas competências. Evite confundir uso de ferramenta de IA com experiência de integração em produção. |

HTML, CSS e JavaScript têm caso concreto em HS Imãs. React e TypeScript aparecem no portfolio e OdontoFlow. A exportação da padaria sustenta Next.js, Tailwind e movimento em projeto demonstrativo. Node.js, PostgreSQL e Docker são apresentados como aprofundamento. A trajetória não serve como prova suficiente de domínio dessas ferramentas. Currículo foi verificado como asset e o GitHub público foi consultado. [Habilidades](portfolio-11/evidences/screenshots/habilidades-1440x900-dark-viewport.png) · [Perfil GitHub](https://github.com/AlexsanderGianasi) · [Critérios de níveis](../../src/skills-content.ts)

<a id="portfolio-11-0-18-backlog-de-problemas"></a>

### 11.0 · 18 · Backlog de problemas

**15 registros** · P0 0 · P1 3 · P2 7 · P3 2 · P4 3. P4 descreve oportunidades. O agrupamento reúne sintomas da mesma causa sob um ID. [JSON estruturado](portfolio-11/data/issues.json)

| ID | Prioridade | Problema | Área | Complexidade | Evidência |
|---|---|---|---|---|---|
| [AUD-NAV-001](#portfolio-11-0-18-backlog-de-problemas-aud-nav-001) | P1 | O menu fecha antes de navegar por toque em WebKit | Menu móvel compartilhado | Média | [Evidência](portfolio-11/evidences/screenshots/AUD-NAV-001-webkit-apos-toque.png) |
| [AUD-A11Y-001](#portfolio-11-0-18-backlog-de-problemas-aud-a11y-001) | P1 | Nome acessível da prévia omite a palavra visível | Casos expandidos e acionador de prévia | Baixa | [Evidência](portfolio-11/data/axe.json) |
| [AUD-PERF-001](#portfolio-11-0-18-backlog-de-problemas-aud-perf-001) | P1 | Carga fria e trabalho de thread principal excedem metas de laboratório | Trajetória, Serviços, catálogo e Bella Massa | Alta | [Evidência](portfolio-11/data/performance.json) |
| [AUD-NAV-002](#portfolio-11-0-18-backlog-de-problemas-aud-nav-002) | P2 | Erro EN perde idioma e pulo recarrega arquivo genérico | Fallback e skip link 404 | Média | [Evidência](portfolio-11/evidences/screenshots/AUD-NAV-002-404-idioma-foco.png) |
| [AUD-FUN-001](#portfolio-11-0-18-backlog-de-problemas-aud-fun-001) | P2 | Busca de título sem acentos perde HS Imãs | Catálogo de projetos | Baixa | [Evidência](portfolio-11/evidences/screenshots/AUD-FUN-001-busca-sem-acento.png) |
| [AUD-MOB-001](#portfolio-11-0-18-backlog-de-problemas-aud-mob-001) | P2 | Ilustração permite scroll horizontal em tablet e paisagem | Hero de Hard e Soft Skills | Baixa | [Evidência](portfolio-11/evidences/screenshots/AUD-MOB-001-hard-skills-1024.png) |
| [AUD-MOB-002](#portfolio-11-0-18-backlog-de-problemas-aud-mob-002) | P2 | Mascote intercepta o centro de controles de cards | Mascote fixo sobre catálogos | Média | [Evidência](portfolio-11/evidences/screenshots/AUD-MOB-002-mascote-360.png) |
| [AUD-I18N-001](#portfolio-11-0-18-backlog-de-problemas-aud-i18n-001) | P2 | Trocar idioma de um orçamento perde o assunto | Seletor de idioma em Contato | Baixa | [Evidência](portfolio-11/evidences/screenshots/AUD-I18N-001-orcamento-ao-trocar-idioma.png) |
| [AUD-PRIV-001](#portfolio-11-0-18-backlog-de-problemas-aud-priv-001) | P2 | Finalidade e processador ficam sem contexto no envio | Formulários EmailJS | Baixa | [Evidência](portfolio-11/data/routes.json) |
| [AUD-SEO-001](#portfolio-11-0-18-backlog-de-problemas-aud-seo-001) | P2 | SEO social depende de SITE_URL ausente no build padrão | Configuração de release | Baixa | [Evidência](portfolio-11/data/configured-seo.json) |
| [AUD-A11Y-002](#portfolio-11-0-18-backlog-de-problemas-aud-a11y-002) | P3 | A sequência do catálogo pula de h1 direto para h3 | Títulos dos cards no catálogo | Baixa | [Evidência](portfolio-11/data/axe.json) |
| [AUD-ARCH-001](#portfolio-11-0-18-backlog-de-problemas-aud-arch-001) | P3 | Documentação confunde rotas e fonte ativa | Documentação e fontes da demo | Baixa | [Evidência](#portfolio-11-0-02-inventario-da-aplicacao) |
| [AUD-UX-001](#portfolio-11-0-18-backlog-de-problemas-aud-ux-001) | P4 | Atalhos técnicos e catálogo pedem descoberta em camadas | Menu e cards | Média | [Evidência](portfolio-11/evidences/screenshots/projetos-390x844-dark-viewport.png) |
| [AUD-REC-001](#portfolio-11-0-18-backlog-de-problemas-aud-rec-001) | P4 | Evidências podem ligar ferramentas a contribuições verificáveis | Competências e estudos de caso | Média | [Evidência](#portfolio-11-0-17-avaliacao-recrutador) |
| [AUD-UI-001](#portfolio-11-0-18-backlog-de-problemas-aud-ui-001) | P4 | Componentes visuais repetem decisões de superfície | Tokens e variações por rota | Média | [Evidência](#portfolio-11-0-04-ui-ux) |

<a id="portfolio-11-0-18-backlog-de-problemas-aud-nav-001"></a>

#### AUD-NAV-001

**O menu fecha antes de navegar por toque em WebKit** · P1 · Navegação

| Campo | Registro |
|---|---|
| Página e componente | Menu móvel compartilhado |
| Ambiente | WebKit 27.2, iPhone 13 emulado, 390 × 844, PT; EN no reteste |
| Frequência | Reproduzido isoladamente e em 10 origens no lote WebKit |
| Reprodução | Abra a Home, toque no menu e toque em Contato. Repita com Serviços e na Home EN. |
| Esperado | O link selecionado abre a rota indicada e o menu fecha depois da interação. |
| Observado | O painel fecha e a URL permanece na origem. Enter e rodapé chegam a Contato. |
| Causa e grau de certeza | Header transfere o foco para Início. O focusout com relatedTarget nulo aciona o fechamento antes de concluir o toque. |
| Impacto técnico | Links do menu ficam indisponíveis por toque no cenário WebKit. |
| Impacto comercial | Pode interromper orçamento e descoberta de serviços. |
| Impacto para recrutamento | Pode impedir acesso a casos e contato profissional. |
| Arquivos envolvidos | src/App.tsx:142 |
| Correção proposta | Tratar toque interno como interação no menu e fechar após ativação real. Preservar Escape, saída de foco por teclado e clique fora. |
| Complexidade e risco | Média · Alto |
| Estado | Confirmado em engine, aparelho físico pendente |

[Evidência principal](portfolio-11/evidences/screenshots/AUD-NAV-001-webkit-apos-toque.png) · [Complemento](portfolio-11/data/targeted-retests.json)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-a11y-001"></a>

#### AUD-A11Y-001

**Nome acessível da prévia omite a palavra visível** · P1 · Acessibilidade

| Campo | Registro |
|---|---|
| Página e componente | Casos expandidos e acionador de prévia |
| Ambiente | Edge 159, 1440 × 900, PT, escuro |
| Frequência | 3 de 3 diálogos de projeto nas análises axe |
| Reprodução | Abra cada projeto no catálogo, localize a prévia de celular e compare o texto com o nome anunciado. |
| Esperado | O nome acessível contém o rótulo visível, conforme WCAG 2.5.3. |
| Observado | A UI mostra “Interagir”, mas o nome começa por “Testar versão mobile” e omite o texto visível. |
| Causa e grau de certeza | aria-label substitui o rótulo textual, e a legenda tem aria-hidden. |
| Impacto técnico | Controle perde equivalência entre texto visual e comando por voz. |
| Impacto comercial | Dificulta experimentar a demonstração pelo rótulo que aparece. |
| Impacto para recrutamento | Dificulta verificar interatividade com tecnologia assistiva. |
| Arquivos envolvidos | src/project-presentation.tsx:39 |
| Correção proposta | Alinhar nome e legenda a partir da mesma tradução, preservando o contexto do projeto. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado por axe e código |

[Evidência principal](portfolio-11/data/axe.json) · [Complemento](portfolio-11/evidences/screenshots/hs-imas-expand-100.png)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-perf-001"></a>

#### AUD-PERF-001

**Carga fria e trabalho de thread principal excedem metas de laboratório** · P1 · Performance

| Campo | Registro |
|---|---|
| Página e componente | Trajetória, Serviços, catálogo e Bella Massa |
| Ambiente | Edge 159, Lighthouse 13.8 e CDP móvel 390 × 844 com CPU 4× |
| Frequência | Duas amostras frias por rota no perfil 4× e uma rodada Lighthouse |
| Reprodução | Abra Trajetória, Serviços, Projetos e a demo de padaria com cache vazio em rede móvel emulada. |
| Esperado | LCP de referência até 2,5 s e Lighthouse Performance de pelo menos 90. |
| Observado | Trajetória 77/865,5 ms TBT e Serviços 86/498,5 ms TBT. Projetos chegou a 3,50 s de LCP e Bella Massa a 5,24 s no perfil 4×. |
| Causa e grau de certeza | Comprovados volume de mídia PNG na padaria e JS comum. A participação exata de cada efeito na CPU exige perfil isolado. |
| Impacto técnico | Perda de margem em rede/CPU limitada. |
| Impacto comercial | Atraso até identificar oferta ou abrir prova comercial. |
| Impacto para recrutamento | Demonstração parece mais lenta que a interface do portfólio. |
| Arquivos envolvidos | src/App.tsx · src/light-rays.tsx · public/projects/padaria/ |
| Correção proposta | Criar orçamento por rota, converter numa nova exportação autorizada e medir efeitos e hidratação separadamente. |
| Complexidade e risco | Alta · Alto |
| Estado | Confirmado em laboratório |

[Evidência principal](portfolio-11/data/performance.json) · [Complemento](portfolio-11/evidences/lighthouse/journey.json)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-nav-002"></a>

#### AUD-NAV-002

**Erro EN perde idioma e pulo recarrega arquivo genérico** · P2 · Navegação

| Campo | Registro |
|---|---|
| Página e componente | Fallback e skip link 404 |
| Ambiente | Edge, 1440 × 900, PT/EN, preview local |
| Frequência | 2 de 2 endereços ausentes amostrados no reteste |
| Reprodução | Acesse /en/unknown-audit/ e /endereco-ausente/. Use Tab e Enter no primeiro link. |
| Esperado | Manter URL inválida, idioma e mover foco para main. |
| Observado | EN mostra PT-BR. Em ambos o pulo abre /404.html#main e troca o documento. |
| Causa e grau de certeza | Fallback do preview sempre usa 404.html. Skip link deriva o caminho conhecido de erro e o base interfere no hash relativo. |
| Impacto técnico | Idioma e URL de erro deixam de corresponder ao contexto. |
| Impacto comercial | Cria hesitação para visitante internacional em uma recuperação. |
| Impacto para recrutamento | A navegação de recuperação parece inacabada. |
| Arquivos envolvidos | vite.config.ts · src/App.tsx:578 · scripts/render.mjs |
| Correção proposta | Resolver fallback EN e construir o pulo para a própria URL em uso. Verificar status no host. |
| Complexidade e risco | Média · Médio |
| Estado | Confirmado no preview e no DOM |

[Evidência principal](portfolio-11/evidences/screenshots/AUD-NAV-002-404-idioma-foco.png) · [Complemento](portfolio-11/data/reproductions.json)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-fun-001"></a>

#### AUD-FUN-001

**Busca de título sem acentos perde HS Imãs** · P2 · Busca

| Campo | Registro |
|---|---|
| Página e componente | Catálogo de projetos |
| Ambiente | Edge, Firefox e WebKit, build local; PT e tema escuro no reteste |
| Frequência | Duas formas sem diacrítico no reteste retornaram zero |
| Reprodução | Digite HS Imãs, hs imas e HS IMAS com espaços ao redor. |
| Esperado | Resultados equivalentes para caixa, espaços e diacríticos relevantes ao título. |
| Observado | A busca com acento funciona. Sem acento retorna zero e exibe estado vazio. |
| Causa e grau de certeza | A comparação chama trim e toLocaleLowerCase. Diacríticos não são normalizados. |
| Impacto técnico | Falso negativo previsível em teclados sem acentos. |
| Impacto comercial | Cliente pode concluir que o caso de referência não existe. |
| Impacto para recrutamento | Recrutador pode perder o estudo real. |
| Arquivos envolvidos | src/App.tsx:356 |
| Correção proposta | Normalizar tokens consultados e campos, preservando a escrita exibida. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado |

[Evidência principal](portfolio-11/evidences/screenshots/AUD-FUN-001-busca-sem-acento.png) · [Complemento](portfolio-11/data/reproductions.json)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-mob-001"></a>

#### AUD-MOB-001

**Ilustração permite scroll horizontal em tablet e paisagem** · P2 · Responsividade

| Campo | Registro |
|---|---|
| Página e componente | Hero de Hard e Soft Skills |
| Ambiente | Edge, 768–1201 px nas amostras, PT/EN, escuro |
| Frequência | Quatro rotas afetadas. 11 px a 1024 no reteste |
| Reprodução | Abra /habilidades/ em 1024 × 768 e desloque horizontalmente. |
| Esperado | Largura rolável igual à viewport e nenhum deslocamento horizontal. |
| Observado | A página desloca 11 px. Medições também registraram 8–9 px em tablet e paisagem. |
| Causa e grau de certeza | Ocultar apenas o pseudoelemento da órbita em DevTools eliminou o excesso no reteste, de 11 para 0 px. |
| Impacto técnico | Layout movimenta lateralmente ao rolar e no reflow. |
| Impacto comercial | Prejudica sensação de acabamento em tablet. |
| Impacto para recrutamento | Leitura da página de competências perde estabilidade. |
| Arquivos envolvidos | src/skills-page.css:40 |
| Correção proposta | Conter a decoração sem recortar texto, imagem ou foco. Repetir varredura nas duas perspectivas. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado e contribuição isolada |

[Evidência principal](portfolio-11/evidences/screenshots/AUD-MOB-001-hard-skills-1024.png) · [Complemento](portfolio-11/data/targeted-retests.json)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-mob-002"></a>

#### AUD-MOB-002

**Mascote intercepta o centro de controles de cards** · P2 · Toque

| Campo | Registro |
|---|---|
| Página e componente | Mascote fixo sobre catálogos |
| Ambiente | Edge a 360 × 640 em Projetos EN e 820 × 1180 em Serviços PT |
| Frequência | Dois alvos nomeados no reteste |
| Reprodução | Abra as páginas sem rolar e use hit test no centro do flip visível. |
| Esperado | Centro do controle pertence ao próprio card enquanto estiver visível. |
| Observado | Technical details · HS Imãs e Virar card · Sites Institucionais têm o centro coberto pelo mascote nas amostras. |
| Causa e grau de certeza | Posição fixa e camada do mascote coincidem com o alvo da área scrollável. |
| Impacto técnico | Toque pode abrir assistente em vez do card. |
| Impacto comercial | Adiciona tentativa e erro à consulta de serviço. |
| Impacto para recrutamento | Pode ocultar o atalho técnico. |
| Arquivos envolvidos | src/portfolio-mascot.css · src/project-showcase.css |
| Correção proposta | Reservar um corredor de interação ou mover o acionador quando sobrepor controles ativos. |
| Complexidade e risco | Média · Médio |
| Estado | Confirmado por geometria e hit test |

[Evidência principal](portfolio-11/evidences/screenshots/AUD-MOB-002-mascote-360.png) · [Complemento](portfolio-11/evidences/screenshots/AUD-MOB-002-mascote-820.png)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-i18n-001"></a>

#### AUD-I18N-001

**Trocar idioma de um orçamento perde o assunto** · P2 · Internacionalização

| Campo | Registro |
|---|---|
| Página e componente | Seletor de idioma em Contato |
| Ambiente | Edge, 390 × 844, PT para EN, tema claro |
| Frequência | Reproduzido com Essencial |
| Reprodução | Abra Contato com reason=quote, subject=Essencial e fragmento do formulário. Escolha EN. |
| Esperado | Preservar a intenção, o assunto traduzido e posição do formulário. |
| Observado | Chega a /en/contact/ com seletor vazio. A query explícita EN traduz o plano corretamente. |
| Causa e grau de certeza | O link de idioma constrói apenas a rota irmã. O prefill já sabe normalizar título de outro idioma. |
| Impacto técnico | Estado compartilhável desaparece ao trocar idioma. |
| Impacto comercial | Pode gerar pedido com serviço indefinido. |
| Impacto para recrutamento | Aumenta dúvida em contato profissional com assunto pré-definido. |
| Arquivos envolvidos | src/App.tsx:188 · src/contact-page.tsx:96 |
| Correção proposta | Preservar reason e subject permitidos e âncora relevante. Preferir slug estável quando possível. |
| Complexidade e risco | Baixa · Médio |
| Estado | Confirmado |

[Evidência principal](portfolio-11/evidences/screenshots/AUD-I18N-001-orcamento-ao-trocar-idioma.png) · [Complemento](portfolio-11/data/reproductions.json)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-priv-001"></a>

#### AUD-PRIV-001

**Finalidade e processador ficam sem contexto no envio** · P2 · Privacidade

| Campo | Registro |
|---|---|
| Página e componente | Formulários EmailJS |
| Ambiente | Build local, Contato e formulário opcional em Serviços, PT/EN |
| Frequência | Observação nas duas superfícies |
| Reprodução | Abra o formulário e procure explicação curta do destino e uso dos dados ao enviar. |
| Esperado | Explicar finalidade e disponibilizar informação de privacidade com relação ao contato. |
| Observado | O botão envia nome, e-mail e mensagem ao EmailJS sem aviso junto ao envio. |
| Causa e grau de certeza | Envio está centralizado e a UI atual mostra validação e feedback sem texto de finalidade. |
| Impacto técnico | Dados saem do navegador para um processador, o que pede transparência. |
| Impacto comercial | A ausência reduz previsibilidade para quem informa dados de negócio. |
| Impacto para recrutamento | O fluxo de recrutador também coleta endereço e mensagem. |
| Arquivos envolvidos | src/contact-page.tsx · src/interactive.tsx |
| Correção proposta | Exibir nota proporcional sobre finalidade, canal e política do responsável. Verificar configuração da conta. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado por código e inspeção de interface |

[Evidência principal](portfolio-11/data/routes.json) · [Complemento](../../src/interactive.tsx)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-seo-001"></a>

#### AUD-SEO-001

**SEO social depende de SITE_URL ausente no build padrão** · P2 · SEO

| Campo | Registro |
|---|---|
| Página e componente | Configuração de release |
| Ambiente | Build local padrão e build isolado com domínio de teste |
| Frequência | Todos os caminhos no build padrão sem canônica. Configurado validou as famílias amostradas. |
| Reprodução | Gere o build sem SITE_URL, compare com o build isolado e confira head e sitemap. |
| Esperado | A publicação inclui domínio final, canonical, hreflang recíproco, sitemap e OG absoluto. |
| Observado | Default local não gera esses campos. Com SITE_URL produziram-se 50 URLs no sitemap. |
| Causa e grau de certeza | Dependência de ambiente é documentada, mas a confirmação precisa integrar o processo de release. |
| Impacto técnico | Risco operacional de publicar uma saída sem metadados canônicos. |
| Impacto comercial | Compartilhamento pode ficar sem imagem ou URL esperada. |
| Impacto para recrutamento | Casos individuais perdem qualidade de apresentação em links. |
| Arquivos envolvidos | scripts/render.mjs:6 · README.md |
| Correção proposta | Definir ambiente de release e validar saída no host. Garantir aliases canônicos e status 404. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Condição reproduzida, host pendente |

[Evidência principal](portfolio-11/data/configured-seo.json) · [Complemento](portfolio-11/data/routes.json)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-a11y-002"></a>

#### AUD-A11Y-002

**A sequência do catálogo pula de h1 direto para h3** · P3 · Semântica

| Campo | Registro |
|---|---|
| Página e componente | Títulos dos cards no catálogo |
| Ambiente | Edge, PT, claro e escuro |
| Frequência | Dois scans do catálogo |
| Reprodução | Abra Projetos e liste títulos usando inspector ou leitor. |
| Esperado | Agrupar a coleção sob h2 e então usar h3 nos cards. |
| Observado | Os primeiros títulos de card são h3 sem nível de coleção. |
| Causa e grau de certeza | O componente é compartilhado com Home, que fornece título de seção. O catálogo não fornece equivalente semântico. |
| Impacto técnico | Navegação por títulos fica menos previsível. |
| Impacto comercial | Pequena dificuldade para localizar vitrine por headings. |
| Impacto para recrutamento | Pequena dificuldade para saltar a um estudo. |
| Arquivos envolvidos | src/App.tsx · src/project-showcase.tsx |
| Correção proposta | Adicionar heading de coleção ou ajustar nível de título por contexto. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado por axe como boa prática |

[Evidência principal](portfolio-11/data/axe.json) · [Complemento](portfolio-11/data/routes.json)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-arch-001"></a>

#### AUD-ARCH-001

**Documentação confunde rotas e fonte ativa** · P3 · Manutenção

| Campo | Registro |
|---|---|
| Página e componente | Documentação e fontes da demo |
| Ambiente | Git local e README |
| Frequência | Observação estática |
| Reprodução | Compare tabela de rotas do README com manifesto e entradas de Vite. |
| Esperado | Instruções apontam para rotas e fonte que realmente chegam ao build. |
| Observado | README agrupa Sobre com trajetória e existem implementações de padaria com fontes e saídas distintas. |
| Causa e grau de certeza | O histórico de migração está registrado parcialmente e ainda há fontes legadas. |
| Impacto técnico | Risco de editar componente que não é publicado. |
| Impacto comercial | Pode atrasar atualização de demo e preços ilustrativos. |
| Impacto para recrutamento | Reduz a clareza de manutenção no repositório. |
| Arquivos envolvidos | README.md · projects/padaria/ · public/projects/padaria/ |
| Correção proposta | Identificar entrada ativa e separar descrição de Sobre da trajetória no mapa. |
| Complexidade e risco | Baixa · Baixo |
| Estado | Confirmado por leitura e build |

[Evidência principal](#portfolio-11-0-02-inventario-da-aplicacao) · [Complemento](../../README.md)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-ux-001"></a>

#### AUD-UX-001

**Atalhos técnicos e catálogo pedem descoberta em camadas** · P4 · Descoberta

| Campo | Registro |
|---|---|
| Página e componente | Menu e cards |
| Ambiente | Edge 390 × 844 e 1440 × 900, PT |
| Frequência | Observação editorial nas rotas Projetos e Serviços |
| Reprodução | Tente abrir catálogo e detalhes técnicos partindo do header e dos primeiros cards. |
| Esperado | Destinos e importância dos controles ficam evidentes em uma leitura. |
| Observado | Projetos leva aos destaques, Portfólio ao catálogo, e há ícone de flip mais CTA de caso. |
| Causa e grau de certeza | A hierarquia atual acumula atalhos distintos e depender apenas do ícone atrasa a descoberta. |
| Impacto técnico | Aumenta cliques e tempo de descoberta. |
| Impacto comercial | Cliente pode parar antes dos detalhes de serviço. |
| Impacto para recrutamento | Recrutador pode ficar na Home. |
| Arquivos envolvidos | src/App.tsx · src/project-showcase.tsx |
| Correção proposta | Medir tarefa de descobrir caso, tornar os destinos e a função do flip explícitos. |
| Complexidade e risco | Média · Médio |
| Estado | Oportunidade observada |

[Evidência principal](portfolio-11/evidences/screenshots/projetos-390x844-dark-viewport.png) · [Complemento](#portfolio-11-0-04-ui-ux)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-rec-001"></a>

#### AUD-REC-001

**Evidências podem ligar ferramentas a contribuições verificáveis** · P4 · Recrutamento

| Campo | Registro |
|---|---|
| Página e componente | Competências e estudos de caso |
| Ambiente | Build local, casos PT/EN, revisão editorial |
| Frequência | Observação em habilidades e projetos |
| Reprodução | Abra Hard Skills e procure, por tecnologia, uma decisão ou contribuição concreta no projeto. |
| Esperado | A técnica aponta contribuição, contexto e evidência. |
| Observado | Há exemplos e classificações honestas, mas alguns rótulos aplicados têm vínculo genérico ao caso. |
| Causa e grau de certeza | Os itens de habilidade e o catálogo de evidências são declarados em blocos separados. |
| Impacto técnico | Pouca ligação verificável entre habilidade e decisão de implementação. |
| Impacto comercial | Limita a prova do valor técnico para serviço específico. |
| Impacto para recrutamento | Recrutador precisa abrir vários estados para avaliar autoria. |
| Arquivos envolvidos | src/skills-content.ts · src/portfolio-projects.ts |
| Correção proposta | Vincular contribuições reais a código, decisões e casos autorizados. |
| Complexidade e risco | Média · Baixo |
| Estado | Oportunidade editorial |

[Evidência principal](#portfolio-11-0-17-avaliacao-recrutador) · [Complemento](../../src/skills-content.ts)

<a id="portfolio-11-0-18-backlog-de-problemas-aud-ui-001"></a>

#### AUD-UI-001

**Componentes visuais repetem decisões de superfície** · P4 · Design system

| Campo | Registro |
|---|---|
| Página e componente | Tokens e variações por rota |
| Ambiente | Build local, inspeção visual e detector |
| Frequência | Observado nas famílias Contato, Serviços, Projetos e Habilidades |
| Reprodução | Compare estados de botão, card, borda e filtro nas quatro famílias. |
| Esperado | As variações funcionais partem de tokens consistentes. |
| Observado | Existe identidade comum e há declarações por rota para cores, reflexos e raios semelhantes. |
| Causa e grau de certeza | Tokens centrais coexistem com regras específicas e domínio cromático dos casos. |
| Impacto técnico | Custo de manutenção de contraste e tema cresce. |
| Impacto comercial | A experiência pode perder consistência nas próximas expansões. |
| Impacto para recrutamento | Qualidade do sistema fica mais difícil de evidenciar no código. |
| Arquivos envolvidos | src/design-tokens.css · src/contact-page.css · src/skills-page.css · src/project-showcase.css |
| Correção proposta | Consolidar tokens sem apagar identidade de projeto ou estados aprovados. |
| Complexidade e risco | Média · Médio |
| Estado | Oportunidade de manutenção |

[Evidência principal](#portfolio-11-0-04-ui-ux) · [Complemento](portfolio-11/data/impeccable.json)

<a id="portfolio-11-0-19-plano-de-correcoes"></a>

### 11.0 · 19 · Plano de correções

As etapas abaixo são propostas para um próximo ciclo autorizado. A ordem privilegia navegação, acesso e evidência de pronto para publicação.

| Fase | Objetivo e IDs | Dependências e arquivos prováveis | Complexidade e risco | Aceite e testes |
|---|---|---|---|---|
| 01 · Bloqueios prioritários | AUD-NAV-001. Restaurar toque no header e garantir trabalho em qualquer rota. | App.tsx, CSS do header, testes de menu | Média, alto risco de foco | Toque em todos os links, PT/EN, teclado, Escape, clique fora e testes em Safari iOS físico e Chromium. |
| 02 · Funcionalidade | AUD-FUN-001, AUD-NAV-002, AUD-I18N-001. Busca, fallback e contexto. | App.tsx, site-metadata.ts, contact-intent.ts e configuração do host | Média, risco médio | Resultados equivalentes com/sem acento, deep links e histórico. 404 correto por prefixo sem trocar documento no skip link. |
| 03 · Mobile e reflow | AUD-MOB-001 e AUD-MOB-002. Conter órbita e evitar bloqueio do flip. | skills-page.css, portfolio-mascot.css, project-showcase.css | Média, risco médio | Zero excesso na faixa 767–1201, zoom/reflow e hit test de alvos em ambas as línguas. |
| 04 · Performance | AUD-PERF-001. Estabelecer orçamento por rota, dividir JS/CSS quando proveitoso e preparar imagens menores na saída de demo. | Vite, App.tsx, catálogo de assets, revisão de exportação | Alta, risco alto | Repetir CDP e Lighthouse isolados. Trajetória e Serviços ≥90 nas condições de referência e LCP ≤2,5 s nas rotas prioritárias. Demos continuam funcionais. |
| 05 · Acessibilidade | AUD-A11Y-001 antes do release, em paralelo com fase 01. Ajustar também AUD-A11Y-002. | project-presentation.tsx, App.tsx, traduções | Baixa, risco baixo | Nome acessível inclui rótulo visível nos três projetos. axe, voz e leitor de tela em modais. |
| 06 · Consistência | AUD-UI-001 e AUD-ARCH-001. Centralizar decisões de componentes e documentar fontes. | design-tokens.css, CSS por superfície, README e guias | Média, risco médio | Regressão visual claro/escuro, Semântica de estados e mapa de build correto. |
| 07 · Movimento | Reduzir custo sem perder a narrativa, associado a AUD-PERF-001. | journey-stage.ts, motion.ts, light-rays.tsx, CSS de transição | Média/alta, risco médio | Um gesto avança capítulo, escape normal e leitura estática acessível. Medir variação de CPU e dispositivo real. |
| 08 · Comercial e recrutamento | AUD-PRIV-001, AUD-UX-001 e AUD-REC-001. Clareza do contato e prova de autoria. | contact-content.ts, commercial.ts, skills-content.ts e catálogo | Média, risco médio | Cliente encontra preço e orçamento sem perder contexto. Currículo e code links abrem. Aviso de dados e estados de form em PT/EN. |
| 09 · SEO e publicação | AUD-SEO-001, auditoria do host e smoke de integrações. | scripts/render.mjs, CI e hosting escolhido | Baixa/média, dependência do host | Sitemap de 50 URLs esperadas, canonicals e hreflang, OG absoluto, HTTPS, erros e redirects, política de cabeçalhos e teste EmailJS autorizado. |

A janela de release começa após reteste dos P1. A execução em ambiente temporário de produção deve separar alteração de conteúdo, troca de fornecedor e publicação. Em cada etapa repetir os testes direcionados e a suíte de regressão.

<a id="portfolio-11-0-20-prontidao-para-producao"></a>

### 11.0 · 20 · Prontidão para produção

**READY WITH MAJOR IMPROVEMENTS**. O portfólio funciona nos cenários principais e os testes de regressão passaram. O toque de menu em WebKit, o rótulo inacessível na prévia interativa e a degradação em dispositivos limitados justificam fechar P1 antes da divulgação. Hospedagem e entrega real permanecem como validação de release. Classificação local e datada de 12 de dezembro de 2026.

<a id="portfolio-11-0-20-prontidao-para-producao-notas-ponderadas"></a>

#### Notas ponderadas

| Grupo | Categoria | Nota | Evidência resumida |
|---|---|---:|---|
| Produto | Identidade visual | 8,5 | Roxo, tipografia e ilustrações reconhecíveis |
| Produto | UI Design | 8,0 | Escalas claras, mas a primeira dobra é densa em Serviços |
| Produto | UX Design | 7,5 | Acesso usual bem coberto, menu WebKit e descoberta de catálogo pesam |
| Produto | Consistência visual | 7,5 | Linguagem comum com tokens e variantes específicas repetidas |
| Produto | Home | 8,5 | Cargo, currículo, projetos e LogoLoop reconhecíveis |
| Produto | Minha trajetória | 7,5 | Dez capítulos navegados, leitura alternativa, peso perceptível |
| Produto | Projetos | 8,0 | Casos distintos, filtros e transições, busca sem acento falha |
| Produto | Habilidades | 8,0 | Diferencia níveis e evidências, excesso em tablet e vínculo técnico irregular |
| Produto | Serviços | 8,0 | Preços consistentes, guia e planos, profundidade e peso criam atrito |
| Produto | Contato | 8,5 | Três intenções com rascunho e canais, perda de contexto via idioma |
| Produto | Animações | 7,5 | Fases e foco bem testados, alguns efeitos competem por recursos |
| Técnica | Performance | 6,5 | Trajetória 77 e Serviços 86 em LH, imagens pesadas e rede fria |
| Técnica | Acessibilidade | 7,0 | Semântica e foco bons em geral, nome da prévia diverge e leitor real pendente |
| Técnica | Arquitetura | 8,0 | SSG, dados tipados, importação privada e demos separadas |
| Técnica | Qualidade do código | 7,5 | Testes sólidos, App compartilhado amplo e histórico documental confuso |
| Técnica | Segurança local | 7,5 | Audit npm de produção limpo, fronteira privada testada, provedor/host fora da nota |
| Técnica | SEO local | 8,0 | SSR e geração configurada confirmados, publicação depende do domínio |
| Técnica | Internacionalização | 7,5 | Duas versões amplas, 404 EN e contexto de orçamento falham |
| Dispositivos/aparência | Desktop | 8,5 | Primeira dobra previsível e janelas estáveis |
| Dispositivos/aparência | Mobile | 7,0 | Reflow nas larguras amostradas, falha de toque WebKit |
| Dispositivos/aparência | Tablet | 7,5 | Excesso horizontal localizado e mascote cobre alvo |
| Dispositivos/aparência | Tema claro | 8,0 | Superfícies e texto coerentes nos estados consultados |
| Dispositivos/aparência | Tema escuro | 8,5 | Identidade, contraste observado e persistência |
| Audiências | Comercial | 8,0 | Oferta e orçamento claros, evidência real e caminho mobile parcial |
| Audiências | Recrutamento | 8,0 | Perfil, CV, código e papéis distinguíveis, aprofundar autoria |

Pesos entre médias internas simples. Produto 35% × 7,95. Técnica 40% × 7,43. Dispositivos/aparência 15% × 7,90. Audiências 10% × 8,00. **Nota geral ponderada 7,74/10.** O peso técnico maior reflete o objetivo de prontidão. Hosting real, INP de campo e conformidade assistiva integral ficaram sem nota individual.

A leitura complementar Impeccable tem **13/20** com acessibilidade 2, performance 2, responsividade 3, tematização 3 e integridade de implementação 3. A integridade visual passa como sistema reconhecível com variações que precisam consolidar. Avisos do detector sobre gradiente do nome e wobble de loader são ocorrências intencionais e não foram contados como bugs.

<a id="portfolio-11-0-20-prontidao-para-producao-respostas-às-20-perguntas"></a>

#### Respostas às 20 perguntas

| Nº | Resposta |
|---:|---|
| 1 | Maior problema atual é a navegação por toque em WebKit. |
| 2 | Maior qualidade é combinar caso real, demos honestas e caminhos distintos para contratar ou recrutar. |
| 3 | Contato tem o fluxo mais completo e a hierarquia mais clara, considerando layout, intenção, validação e alternativas. |
| 4 | Trajetória precisa mais trabalho de desempenho e conforto em hardware limitado. A falha mais urgente é no header compartilhado. |
| 5 | A geometria mobile é adequada em geral. O toque WebKit e sobreposição do mascote impedem aprovação ampla. |
| 6 | Flip, progressão e revelação orientam estados. A soma de efeitos em Trajetória e Serviços custa tempo de CPU. |
| 7 | Ambientação persistente, microefeitos próximos do ponteiro e reload com cobertura fixa são candidatos à simplificação medidos por tarefa. |
| 8 | Portfólio no dropdown, verso técnico e o limite de rolagem dentro de capítulos precisam de pistas mais evidentes. |
| 9 | Sim, pela identidade, legibilidade, recorte de ilustrações e separação entre casos. Falhas de toque prejudicam essa impressão. |
| 10 | Sim, no uso de dados tipados, SSR, foco, temas e testes. Há oportunidade de reduzir acoplamento e payload. |
| 11 | Manutenção é viável. Entradas legadas e App concentrado pedem orientação e divisão de responsabilidades. |
| 12 | Sim, o cadastro por slug, perspectivas e fluxo de importação suporta expansão. Volume público elevado ainda precisa ser simulado. |
| 13 | Um cliente pode pedir orçamento e WhatsApp. O mobile WebKit e a entrega real de e-mail são pontos de aceite. |
| 14 | Sim. Algumas competências podem apontar melhor para a contribuição individual e código que as demonstra. |
| 15 | Não foi constatado P0 de segurança. Configuração EmailJS, cabeçalhos do host, permissões de iframe e dependência de dev merecem verificação. |
| 16 | Sim, a prévia mobile viola a equivalência de rótulo e nome. Foco, pulo do 404 e reflow trazem riscos adicionais. |
| 17 | Sim, cache frio na padaria, catálogo e rota cinematográfica. Serviços e Trajetória abaixo da meta LH. |
| 18 | Ainda não para divulgação sem ressalvas. Corrigir P1 e validar produção. |
| 19 | Resolver os P1/P2, medir em aparelho e rede reais, fechar configuração de release, tornar evidência de autoria e consistência mais verificáveis. |
| 20 | As dez melhorias abaixo estão em ordem de prioridade. |

1. Restaurar toque no header em WebKit e validar Safari físico.
2. Corrigir nome acessível da prévia nos três diálogos.
3. Reduzir LCP e custo inicial na padaria e no catálogo.
4. Reduzir trabalho de thread principal de Trajetória e Serviços.
5. Conter o overflow da órbita de Habilidades.
6. Evitar colisão do mascote com controles.
7. Preservar contexto em idioma e aceitar busca sem diacríticos.
8. Localizar o 404 e conservar o documento ao pular para o conteúdo.
9. Explicitar uso dos dados de contato e verificar a configuração do provedor.
10. Preparar domínio e políticas do host, sitemap, OG e smoke de publicação.

[Plano](#portfolio-11-0-19-plano-de-correcoes) · [Backlog com reprodução](#portfolio-11-0-18-backlog-de-problemas) · [Pontos pendentes](#portfolio-11-0-03-relatorio-completo)
