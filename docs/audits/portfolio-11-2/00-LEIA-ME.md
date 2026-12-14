# Portfólio 11.2 — Responsividade e estabilidade por toque

Relatório único da etapa, organizado em 13 seções para leitura e transferência de contexto. A auditoria começou em 12 de dezembro de 2026 e a validação foi retomada em 13 de dezembro. As referências de 11.0 e 11.1 explicam as decisões anteriores. [Relatório consolidado 11.0 e 11.1](../RELATORIO-CONSOLIDADO-PORTFOLIO-11.md)

## 00 · Escopo e linha de base

A 11.2 tratou a rolagem lateral em Habilidades e a interferência do mascote em alvos de toque. A validação também encontrou um menu em paisagem cujo último link ficava abaixo da tela (`AUD-MOB-003`) e um giro manual de card que se desfazia durante o redimensionamento (`AUD-MOB-004`). Ambos receberam correções no mesmo fluxo responsivo.

O diagnóstico partiu de `2d698d4` com a implementação 11.1 e seus relatórios presentes no workspace. Lint, typecheck e build passaram antes da edição. A suíte Edge aprovou 68 casos, os testes unitários aprovaram dois e a integração da importação aprovou quatro. `pnpm projects:status` confirmou Bella Massa pronta e publicada no catálogo. Na retomada, o Git estava limpo em `fa8b1ca`, que já incorporava as mudanças e evidências parciais. [Linha de base](data/baseline.json)

## 01 · Resumo executivo

| Indicador | Antes | Depois |
|---|---|---|
| Overflow máximo em Habilidades | 12 px na varredura, com 11 px reproduzíveis a 1024 × 768 nas quatro rotas | 0 px na matriz e na varredura |
| Faixa afetada nas rotas de Habilidades | De 752 a 1213 px nos limites refinados | Nenhuma largura afetada nas amostras |
| Toques originais de Projetos EN e Serviços PT | Os dois abriam o assistente com o card ainda na frente | Os dois giram o card no primeiro toque |
| Colisões do mascote na matriz inicial | 70 ocorrências de controle por amostra | 0 |
| Colisões durante a rolagem direcionada | 18 ocorrências em 665 posições | 0 em 665 posições |
| Rótulos de controles interceptados | 13 distintos entre matriz e rolagem | 0 |
| Menu de 568 × 320 com submenu aberto | Limite inferior em 432,67 px, Contato fora da viewport | Limite inferior em 317,80 px no reteste. Contato recebe clique após rolagem interna |
| Giro manual de serviço ao redimensionar no WebKit | A face voltava sozinha para a frente | Mantém a face escolhida até o próximo toque |
| Testes globais e cross-browser | 68 aprovados na suíte global. A matriz 11.1 tinha 21 execuções com outro recorte | 76 no Edge e 33 na matriz de três motores, contando dois casos aprovados após repetição |

O navegador conferiu 58 endereços, incluindo 56 documentos HTML e duas URLs inexistentes. O posicionamento do mascote é decidido por CSS. A personagem fica no cabeçalho nas larguras em que a margem é pequena e no canto inferior em telas mais largas. O mesmo painel, animação dos olhos e canais de contato continuam disponíveis.

## 02 · Relatório de correções

### AUD-MOB-001 · P2 · Órbita de Habilidades

**Reprodução.** Abrir qualquer variante Hard ou Soft Skills em PT ou EN a 1024 × 768. `clientWidth` era 1024, `scrollWidth` era 1035 e a página aceitava 11 px de rolagem lateral. Desativar apenas `::after` em memória reduziu ambos os excedentes a zero. O anel interno combina inset horizontal negativo com rotações dentro da figura. O navegador contabilizava sua geometria no limite rolável, embora o pseudoelemento não aparecesse no inventário de nós DOM.

**Solução.** Uma camada posicionada dentro da figura contém somente a órbita. O recorte local com `overflow: clip` conserva a rotação e o traçado visível. Retrato, ícones, textos, controles e contornos de foco ficam fora do recorte. Remover o pseudoelemento eliminaria a causa visual, e reduzir a rotação ou o inset mudaria a composição em outras larguras. A contenção resolve a geometria mantendo a composição.

**Validação.** Quatro rotas, os pontos próximos ao breakpoint de 47 rem, a faixa de 767 a 1201 px em passos de 1 px, o intervalo de borda refinado e a tentativa real de rolagem horizontal. Os testes confirmam a presença do pseudoelemento, foco na alternância de perspectiva e leitura do painel. Estado técnico corrigido no ambiente ensaiado. Aparelhos físicos constam nas pendências. [Implementação](../../../src/skills-page.css) · [Figura](../../../src/skills-page.tsx) · [Evidência anterior](evidence/before/skills-1024.png) · [Evidência posterior](evidence/after/skills-1024.png) · [Dados](data/overflow-results.json)

### AUD-MOB-002 · P2 · Interferência do mascote

**Reprodução.** Em Projetos EN a 360 × 640, cinco dos cinco pontos de `Technical details · HS Imãs` eram capturados pelo mascote. Em Serviços PT a 820 × 1180, quatro dos cinco pontos de `Virar card · Sites Institucionais` eram capturados. Nos dois casos, `touchscreen.tap` no centro do controle, na posição original de rolagem, abria o assistente. As faces dos cards continuavam na frente.

**Causa.** O botão fixo criava uma camada interativa sobre a área que recebe conteúdo em larguras menores. A arte interna já ignorava eventos de ponteiro. O próprio botão do mascote era o primeiro elemento do hit test.

**Solução.** O acionador compacto de 44 × 44 px ocupa espaço real na faixa de ações do cabeçalho até 86 rem, a faixa anteriormente tratada no rodapé para compensar o botão flutuante. Em larguras maiores, o acionador permanece fixo no canto original. O mesmo popover atende as duas posições. A regra CSS exibe um único acionador de cada vez e mantém a ordem de foco do cabeçalho no modo compacto. O `ResizeObserver` observa apenas o tamanho da órbita de cada acionador para conectar a reação ao ponteiro quando ele está visível. A posição é independente de listeners de scroll, loops de colisão e medições por frame.

**Alternativas.** Reduzir o botão no canto reduziria a área de toque e ainda permitiria colisão durante a rolagem. Reservar uma faixa lateral diminuiria a largura útil dos cards. Reposicionar com inspeção contínua colocaria custo e estabilidade de interação sob as condições de scroll. O espaço no cabeçalho oferece um alvo separado e previsível.

**Validação.** Hit test de cinco pontos, toque direto, estados antes e depois do flip, redimensionamento, rolagem e abertura do painel. O foco passa para Fechar na abertura. Diálogos nativos de projeto e prévia mantêm o acionador de fundo fora da interação e devolvem foco aos respectivos botões. Estado técnico corrigido no ambiente ensaiado. [Componente](../../../src/portfolio-mascot.tsx) · [Estilos](../../../src/portfolio-mascot.css) · [Casos originais antes](data/original-collisions-before.json) · [Casos originais depois](data/original-collisions-after.json)

### AUD-MOB-003 · P2 · Menu em paisagem

**Reprodução.** Em 568 × 320, abrir o menu e expandir Sobre. O menu chegava a 432,67 px. Contato começava a 381,28 px, fora da área visível de um cabeçalho fixado à borda superior, com `overflow-y: visible`.

**Solução e reteste.** A altura máxima do menu usa a viewport dinâmica descontando o cabeçalho. A própria lista aceita rolagem vertical e os submenus abrem por ativação dentro dessa lista. Isso mantém as linhas estáveis quando passam sob o mouse durante a rolagem. O menu desktop mantém abertura por hover. No reteste Chromium, o menu termina em 317,80 px. Os cinco pontos do link recebem eventos após a rolagem interna e o clique chega a `/contato/`. [Estilo](../../../src/journey.css) · [Medição anterior](data/baseline.json) · [Medição posterior](data/landscape-after.json)

### AUD-MOB-004 · P2 · Face manual durante redimensionamento

**Reprodução e causa.** Em Serviços, o WebKit em perfil de iPad emulado abria o verso de Sites Institucionais no primeiro toque. Depois de redimensionar e reposicionar o card na viewport, o navegador emitia `pointerleave` com `pointerType: mouse` a partir da interação de toque. O evento fechava a face manual antes do segundo toque. O registro mostra a mudança de `data-flipped` de `true` para `false` sem nova ativação.

**Solução e reteste.** O componente compartilhado diferencia giro iniciado por hover e giro explícito. A saída do ponteiro encerra o estado automático de hover. O verso selecionado manualmente continua acionável após scroll e resize. O teste confere o estado após a renderização da nova geometria, verifica cinco pontos e envia o segundo toque para retornar à frente. A coleta posterior confirmou o fechamento automático por hover no Edge e registrou o mesmo evento de saída no WebKit, com o verso preservado até o segundo toque. [Componente compartilhado](../../../src/project-showcase.tsx) · [Sequência anterior](data/flip-resize-before.json) · [Sequência posterior](data/flip-resize-after.json) · [Testes](../../../tests/responsive-stability.spec.mjs)

## 03 · Responsividade mobile

Foram usadas as 11 dimensões de referência de 320 × 568 a 480 × 854, incluindo 360 × 640 e 390 × 844. A matriz cobre todas as rotas publicadas do build local. O complemento mede as rotas principais em condições de reflow e nos dois temas em amostras direcionadas. Home, catálogos, habilidades, contato, trajetória, demos e páginas de erro usam as rotas originais.

Na prova de interação, as áreas centrais dos flips recebem o toque no primeiro acionamento, com checagem adicional dos pontos internos. Após mudar para 390 × 844, o botão da face traseira é acionado para restaurar a frente, com o assistente ainda disponível. Os fluxos existentes de navegação, serviços, formulário e trajetória fazem parte da regressão global. [Matriz](data/responsive-matrix.csv) · [Testes](../../../tests/responsive-stability.spec.mjs)

## 04 · Tablet e paisagem

Tablets de 600 × 960 a 1280 × 800 incluíram 768 × 1024, 820 × 1180, 834 × 1194, 912 × 1368, 1024 × 768, 1024 × 1366, 1180 × 820 e 1194 × 834. Paisagem incluiu 568 × 320, 640 × 360, 667 × 375, 800 × 360, 844 × 390 e 932 × 430, além de 1024 × 768 e 1180 × 820. As dimensões repetidas foram medidas uma vez por rota nessa parte da matriz.

O posicionamento do mascote percorre as larguras do menu móvel e do menu desktop compacto. Foram inspecionados os limites de 912, 1024, 1280, 1376 e 1440 px. O menu de 57 a 68 rem usa uma margem interna menor e reserva a largura intrínseca da navegação, medida após um rótulo inglês de 19 px em 912 px. A mudança de posição ocorre entre 1376 e 1440 nos cenários de interação do teste, com amostras geométricas também a 1375, 1376 e 1377. [Serviços em 820 × 1180 antes](evidence/before/services-pt-820.png) · [Depois](evidence/after/services-pt-820.png)

## 05 · Varredura contínua

O Edge mediu 2.206 estados por build na matriz, 2.393 na varredura e 665 posições na inspeção de rolagem. São 5.264 medições comparáveis por build. A matriz principal contém 35 dimensões e 58 endereços. A cobertura adicional desdobra temas e equivalências de reflow nas famílias principais. A varredura de 320 a 1440 px usa degraus de 16 px nas rotas representativas e pontos extras vizinhos a breakpoints, alcançando 487 larguras únicas. As quatro rotas de Habilidades receberam amostras de cada largura inteira entre 767 e 1201 px.

Os 424 retestes de fronteira compararam a camada atual com a geometria da órbita antiga recomposta em CSS somente no navegador. O início corresponde ao breakpoint de 752 px e o último excesso na fronteira foi a 1213 px. A inspeção isolada confirma a contribuição da órbita sem redefinir a matriz histórica.

As colunas incluem rota, idioma, tema, largura solicitada, largura DOM, largura rolável, estado, alvos interceptados e resultado. `extra` mede apenas a diferença positiva. Valores menores de `scrollWidth`, observados onde o navegador desconta a barra vertical, equivalem a zero de excesso lateral. Os testes de Habilidades também tentam rolar o documento para confirmar que ele permanece em `scrollX = 0`. [Matriz por dimensão](data/responsive-matrix.csv) · [Varredura](data/continuous-width-scan.csv) · [Fronteiras](data/orbit-boundaries.json)

## 06 · Mascote, colisões e camadas

Para cada controle com caixa visível e habilitada, os dados verificam o centro e quatro pontos internos com `elementsFromPoint`. A ocorrência é atribuída ao mascote quando o elemento no topo pertence ao acionador ou à interface e o primeiro elemento da página por trás pertence ao controle consultado. Isso evita atribuir colisão a ícones internos, controles inertes ou elementos atrás de outros overlays. As medições de rolagem abrangem 19 endereços representativos, cinco viewports e sete posições, incluindo o fim da página.

A própria janela do assistente usa o popover nativo com Escape e retorno de foco no fluxo por teclado. Os modais da galeria, prévia, projeto e serviço usam a camada superior nativa, que impede o foco nos acionadores de fundo. O teste permanente exerce projeto e prévia aninhada, e a suíte existente verifica galeria e serviço. O painel conserva a altura útil calculada com `dvh` e considera os insets de segurança previstos no CSS. [Gravação](evidence/recordings/mascote.webm) · [Medidas por fase](data/collision-results.json)

## 07 · Acessibilidade responsiva

O reflow foi medido com viewports de 1280, 1024, 853, 640 e 320 CSS px, aproximações de 100%, 125%, 150%, 200% e 400% sobre a largura de referência. A matriz mede a geometria nessas condições. Pinça, ampliação de texto, zoom nativo, áreas físicas de recorte e teclado virtual exigem outros ensaios. [WCAG 2.2 · Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

O alvo compacto do mascote mede 44 × 44 CSS px. Os controles de menu e flip foram exercitados com mouse, toque emulado e teclado. Os links de breadcrumb dos estudos de caso têm cerca de 23 px de altura. As oito amostras direcionadas, em PT e EN, verificaram que círculos de 24 px em torno dos alvos ficam afastados do link vizinho. O retorno de foco dos diálogos e o skip link fazem parte da regressão. [Espaçamento dos alvos](data/target-spacing.json) · [WCAG 2.2 · Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [WCAG 2.2 · Focus Not Obscured Minimum](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum)

## 08 · Testes de regressão

Oito casos permanentes cobrem as quatro rotas de Habilidades, os dois toques originais, o posicionamento e a hierarquia de diálogos, e o menu curto em paisagem. A suíte global inclui os 68 casos anteriores, incluindo filtros, busca sem diacríticos, troca de idioma com contexto de orçamento, 404, loader, modais, trajetória, os três projetos e as duas demos locais. O formulário usa interceptação de EmailJS. A matriz cross-browser repete os oito casos novos e os três de navegação 11.1 em Chromium, Firefox e WebKit. Edge executa a suíte global e a matriz de geometria.

Na primeira rodada em dev houve recarga do servidor durante a edição e a abertura por toque expôs a necessidade de transferir o foco ao botão Fechar. A transferência foi ligada ao evento de abertura do popover. A primeira rodada cross-browser completa teve 29 aprovados, três reprovados e um caso instável. Depois de limitar a abertura automática de submenus no menu rolável, restou a falha no WebKit, reproduzida por inspeção da sequência real de eventos do giro manual. O reteste rola o menu com a roda e envia o toque nas coordenadas obtidas depois de conferir os cinco pontos do verso. Os resultados finais distinguem aprovação, falha, testes instáveis e ignorados. [Totais de testes](data/test-results.json) · [Configuração da matriz de navegador](scripts/playwright.config.mjs)

| Validação final | Aprovações | Reprovados | Ignorados |
|---|---:|---:|---:|
| Suíte global Edge | 76 | 0 | 0 |
| Chromium, Firefox e WebKit | 31 na primeira tentativa e 2 pós-repetição | 0 finais | 0 |
| Testes unitários | 2 | 0 | 0 |
| Integração da importação | 4 | 0 | 0 |

Os dois casos instáveis são do menu em inglês da 11.1. No Firefox a primeira tentativa excedeu 75 segundos. No WebKit um toque em Projects, na execução concorrente, manteve a página de origem. Ambos passaram na repetição da mesma matriz. Os oito testes novos passaram nos três motores sem repetição. Build, lint e typecheck passaram no workspace local. Os dados incluem os retestes individuais do menu em inglês e a lista de validações físicas pendentes. [Edge](data/playwright-after.json) · [Matriz de navegadores](data/playwright-cross-browser.json) · [Firefox isolado](data/playwright-firefox-retest.json) · [WebKit isolado](data/playwright-webkit-retest.json) · [Build](data/build.txt) · [Lint](data/lint.txt) · [Typecheck](data/typecheck.txt)

Reprodução no Windows com Node.js 24, pnpm e os navegadores do Playwright instalados.

```powershell
pnpm lint
pnpm typecheck
pnpm build
pnpm test:unit
pnpm test:projects
$env:PLAYWRIGHT_CHANNEL = 'msedge'
pnpm test:e2e
Remove-Item Env:PLAYWRIGHT_CHANNEL
pnpm exec playwright test tests/responsive-stability.spec.mjs tests/stability-menu.spec.mjs --browser=all
```

Para retestar as medições no build local, execute `pnpm preview --host 127.0.0.1 --port 4594` e invoque o [script de medição](scripts/measure.mjs) com `after matrix`, `after sweep` e `after diagnostics` a partir da raiz.

## 09 · Comparação visual

São 13 pares de capturas com as mesmas rotas, dimensões e esquemas de cor, obtidos com movimento reduzido. Em 1440 × 900, Serviços ficou idêntico em pixels e Home e Habilidades diferiram em um pixel por captura. O cabeçalho com o mascote compacto e a ausência do botão flutuante são as diferenças esperadas no mobile e tablet. A abertura do painel mudou a região que ele ocupa. A decoração de Habilidades continua visível em 768, 820, 1024 e 1201 px. Os cards conservam tipografia, proporções e os estados de interação.

| Cenário | Antes | Depois |
|---|---|---|
| Home mobile clara | [Captura](evidence/before/home-390.png) | [Captura](evidence/after/home-390.png) |
| Projetos EN em 360 × 640 | [Captura](evidence/before/projects-en-360.png) | [Captura](evidence/after/projects-en-360.png) |
| Serviços PT em 820 × 1180 | [Captura](evidence/before/services-pt-820.png) | [Captura](evidence/after/services-pt-820.png) |
| Habilidades Soft EN em 820 px | [Captura](evidence/before/skills-en-soft-820.png) | [Captura](evidence/after/skills-en-soft-820.png) |
| Assistente aberto | [Captura](evidence/before/assistant-open.png) | [Captura](evidence/after/assistant-open.png) |
| Projeto expandido | [Captura](evidence/before/project-dialog.png) | [Captura](evidence/after/project-dialog.png) |
| Home desktop | [Captura](evidence/before/home-desktop.png) | [Captura](evidence/after/home-desktop.png) |

[Comparação de todos os pares](data/visual-comparison.json)

## 10 · Backlog consolidado

| ID | Prioridade | Estado após 11.2 |
|---|---|---|
| AUD-NAV-001 | P1 | Correção 11.1 retestada. Safari em iPhone físico pendente |
| AUD-A11Y-001 | P1 | Correção 11.1 validada no escopo automatizado |
| AUD-PERF-001 | P1 | Aberto para etapa dedicada |
| AUD-NAV-002 | P2 | Correção 11.1 validada localmente. Status HTTP e fallback no host público pendentes |
| AUD-FUN-001 | P2 | Correção 11.1 validada |
| AUD-MOB-001 | P2 | Corrigido e validado nas quatro rotas em ambiente emulado |
| AUD-MOB-002 | P2 | Corrigido e validado em ambiente emulado. Toque físico pendente |
| AUD-I18N-001 | P2 | Correção 11.1 validada |
| AUD-PRIV-001 | P2 | Aberto. Validação do contato e provedor em etapa futura |
| AUD-SEO-001 | P2 | Pendente de configuração do release e smoke no host |
| AUD-A11Y-002 | P3 | Correção 11.1 validada |
| AUD-ARCH-001 | P3 | Aberto para documentação e revisão de fontes |
| AUD-UX-001 | P4 | Oportunidade de descoberta de ações e destinos |
| AUD-REC-001 | P4 | Oportunidade de ligar competências a evidências |
| AUD-UI-001 | P4 | Oportunidade de consolidar decisões de componentes |
| AUD-MOB-003 | P2 | Identificado e corrigido na validação da navegação em paisagem |
| AUD-MOB-004 | P2 | Identificado e corrigido no giro manual em WebKit emulado |

[Backlog 11.0 com reproduções](../portfolio-11/18-BACKLOG-DE-PROBLEMAS.md) · [Estados estruturados](data/issues-status.json)

## 11 · Arquivos alterados

| Arquivo | Responsabilidade na etapa |
|---|---|
| [src/skills-page.tsx](../../../src/skills-page.tsx) e [src/skills-page.css](../../../src/skills-page.css) | Isolamento da órbita decorativa |
| [src/App.tsx](../../../src/App.tsx) | Acionador compacto na faixa de ações do cabeçalho |
| [src/portfolio-mascot.tsx](../../../src/portfolio-mascot.tsx) e [src/portfolio-mascot.css](../../../src/portfolio-mascot.css) | Apresentações responsivas, um painel e foco ao abrir |
| [src/journey.css](../../../src/journey.css) | Altura e rolagem do menu compacto compartilhado |
| [src/premium.css](../../../src/premium.css) | Espaço e largura intrínseca dos links do cabeçalho compacto |
| [src/project-showcase.tsx](../../../src/project-showcase.tsx) | Preservação da face manual durante scroll e resize |
| [tests/responsive-stability.spec.mjs](../../../tests/responsive-stability.spec.mjs) | Oito casos permanentes de regressão |
| [Código de auditoria](scripts/) | Coleta, execução cross-browser e consolidação de resultados |

O relatório é um arquivo Markdown único, com as evidências PNG e WebM e os dados CSV e JSON em diretórios auxiliares.

## 12 · Pendências e próxima fase

- Repetir toque, scroll e foco em iPhone com Safari, Android físico e iPad físico, incluindo barras dinâmicas, notch, orientação e teclado virtual.
- Completar validações assistivas em leitor de tela, zoom nativo, pinça e ampliação de texto. Os resultados geométricos são de viewport emulada.
- Validar hospedagem definitiva, respostas HTTP públicas, configuração canônica e envio real de EmailJS quando autorizado.
- Tratar performance e movimento na fase 11.3 após autorização. A nota de 7,74/10 pertence à auditoria 11.0.
