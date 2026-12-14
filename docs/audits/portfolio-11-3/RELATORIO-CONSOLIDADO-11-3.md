# Portfólio 11.3 — Movimento e performance

Auditoria local de 13 de dezembro de 2026. Este documento consolida o trabalho de performance e a validação da experiência de navegação. As auditorias anteriores registram as decisões de funcionalidade, acessibilidade e responsividade. [11.0 e 11.1](../RELATORIO-CONSOLIDADO-PORTFOLIO-11.md) · [11.2](../portfolio-11-2/00-LEIA-ME.md)

## 01 · Escopo e linha de base

A etapa trata de AUD-PERF-001 em Vite estático, React e TypeScript, incluindo a distribuição de assets da demo estática Bella Massa. A referência partiu de `fa8b1ca` com alterações locais da 11.2. Lint, typecheck, build e 76 testes Edge passaram no estado inicial. A coleção começou pelo build de produção em preview local. [Git inicial](data/git-before.txt) · [Build inicial](data/build-before.txt) · [Regressão inicial](data/regression-before.json) · [Inventário inicial](data/inventory-before.json)

## 02 · Resumo executivo

**Etapa parcialmente concluída.** A redução de bytes e a melhora do LCP móvel em Home, Projetos, Serviços, Contato e Bella Massa foram verificadas. Trajetória em inglês, Habilidades e OdontoFlow ficaram mais lentos nessa série. Trajetória e Serviços avançaram no Lighthouse, mas ficaram abaixo de 90 e acima de 200 ms de TBT. AUD-PERF-001 continua aberto.

| Rota | LCP móvel CDP antes → depois | Lighthouse antes → depois | TBT Lighthouse antes → depois |
|---|---:|---:|---:|
| Home | 2,30 → 1,78 s | 61 → 61 | 6.740 → 6.536 ms |
| Trajetória | 2,20 → 2,44 s | 57 → 61 | 6.780 → 4.555 ms |
| Projetos | 3,13 → 2,83 s | 61 → 62 | 3.550 → 3.594 ms |
| Hard Skills | 1,71 → 2,11 s | 66 → 64 | 2.976 → 3.595 ms |
| Soft Skills | 1,71 → 1,97 s | 66 → 67 | 2.241 → 2.772 ms |
| Serviços | 3,58 → 2,44 s | 59 → 62 | 7.141 → 7.229 ms |
| Contato | 3,28 → 2,87 s | 77 → 73 | 688 → 1.205 ms |
| HS Imãs | 2,06 → 1,93 s | 87 → 90 | 318 → 274 ms |
| OdontoFlow | 1,32 → 1,52 s | 90 → 86 | 398 → 530 ms |
| Bella Massa | 5,25 → 2,14 s | 74 → 59 | 1.244 → 2.274 ms |

As medianas de CLS no perfil móvel ficaram entre 0 e 0,02. A Trajetória EN no tema claro passou de 2,18 para 2,77 s de LCP. Serviços EN passou de 3,35 para 3,15 s. O CSV inclui as amplitudes, os demais perfis e os valores de FCP, Speed Index, tarefas longas, bytes e tempo de execução. [Comparação](data/performance-comparison.csv)

No perfil B, Bella Massa teve faixas de LCP de 5,17–5,35 s antes e 2,10–2,21 s depois. Em Serviços as faixas foram 3,41–3,90 s e 2,34–3,31 s. Projetos também melhorou nas cinco amostras comparadas por faixa. A Home apresentou uma execução final de 3,12 s, acima do pior resultado inicial, apesar da melhora da mediana. A Trajetória PT passou de uma faixa estreita de 2,18–2,21 s para 2,09–2,84 s. [Amostras e dispersão](data/performance-comparison.csv)

## 03 · Metodologia

| Perfil | Viewport | CPU | Rede | Movimento |
|---|---|---:|---|---|
| A | 1440 × 900, DPR 1 | 1× | loopback local | padrão |
| B | 390 × 844, DPR 2 | 4× | 200.000 B/s download, 100.000 B/s upload, 150 ms | padrão |
| C | 360 × 640, DPR 2 | 6× | 87.500 B/s download, 43.750 B/s upload, 250 ms | padrão |
| D | 1440 × 900, DPR 1 | 1× | loopback local | reduzido |

Ambiente Windows 11, Intel Xeon E5-2620 v3, 12 processadores lógicos, 16 GB de RAM, NVIDIA GTX 960 com ANGLE Direct3D11 no Edge 159 headless e Node.js 24.13.1. Cada navegação CDP usa contexto novo, cache HTTP desabilitado, `load` e uma janela de 950 ms. Dark/PT é o padrão, com cenários EN/light de Trajetória e Serviços. Cinco amostras B para Trajetória, Projetos, Serviços e Bella Massa. Três nas outras combinações selecionadas. As coletas de navegador, builds e suítes de regressão são executadas em fases isoladas.

O Lighthouse 13.8 usa simulação móvel de 390 × 844, 1600 kbit/s, RTT de 150 ms e CPU 4×. O cálculo simulado usa seus próprios modelos de rede e tarefa. A série CDP aplica limitação diretamente no navegador. Cada método compara o mesmo perfil consigo próprio. O CSV traz contagem, mínimo, mediana, máximo, amplitude e diferença das medianas. [Dados CDP iniciais](data/performance-before.json) · [Dados CDP finais](data/performance-after.json) · [Comparação](data/performance-comparison.csv) · [Coleta](scripts/measure.mjs)

Foram 89 navegações CDP e 38 execuções Lighthouse por build. Para reproduzir o cenário final, execute o build e mantenha o preview em um terminal separado. A coleta Lighthouse usa Edge, Lighthouse 13.8 e `chrome-launcher` instalados no diretório apontado por `AUDIT_TOOLS`, fora das dependências do portfólio. Execute as medições em sequência.

```powershell
pnpm build
pnpm preview --host 127.0.0.1 --port 4593 --strictPort --bypass-lock
```

```powershell
$audit = 'docs/audits/portfolio-11-3/scripts'
node "$audit/measure.mjs" after navigation
node "$audit/measure.mjs" after lighthouse
node "$audit/compare.mjs"
node "$audit/check-budgets.mjs"
```

Os coletores reutilizam amostras já registradas na fase selecionada. Para uma coleta nova, guarde os dados e evidências atuais em outro diretório antes de executar os mesmos comandos.

LCP, FCP, CLS, TTFB e tarefas longas são observações de laboratório. O Lighthouse calcula Speed Index e TBT. INP requer dados de campo. A duração entre callbacks do navegador registra cadência observada na thread principal. A GPU pode apresentar frames em outra cadência. [Web Vitals](https://web.dev/articles/vitals) · [Total Blocking Time](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time)

## 04 · Gargalos confirmados

- A Home transferia a capa de 1.470.132 bytes da Bella Massa em PNG. A demo inicialmente transferia a capa e duas imagens adjacentes com cerca de 4,5 MB somados. Os PNGs têm 1.024 × 1.024 e a capa e a primeira imagem de galeria têm cópias idênticas no catálogo.
- Projetos transferia o retrato de desktop mesmo a 390 px, faixa em que a CSS já oculta a figura. Serviços e Contato selecionavam a variante de 1.152 px para telas DPR 2 de referência porque o conjunto saltava de 640 para 1.152 px.
- A entrega inicial comum continha 303,60 kB de JS de aplicação, 228,37 kB do runtime compartilhado e 178,90 kB de CSS minificado no build, antes de gzip. O código da Trajetória, das competências, do contato e dos serviços chegava junto nas páginas do portfólio.
- Nos traces do Edge a CPU 4×, algumas tarefas longas iniciais agregam layout, avaliação do módulo e recálculo de estilo. Compilação e parsing de JS tinham um custo menor na amostra. As métricas de bootstrap do Lighthouse atribuem grande parte do TBT a trabalho concorrente de layout e tarefas sem URL, com avaliação de scripts mais alta na Trajetória. [Traces iniciais](data/trace-before.json) · [Relatórios Lighthouse iniciais](evidence/lighthouse/before/)

## 05 · Experimentos isolados

Os controles temporários desabilitam WebGL, filtros ou animação ambiente em contextos próprios. Na amostra desktop com CPU 4×, a Trajetória com WebGL registrou 122 draws em 1,6 s, 7.155 ms de TaskDuration acumulada e 1.194 ms de ScriptDuration. Desabilitar WebGL naquele ensaio registrou 5.482 ms e 743 ms. As medições incluem startup, janela estável e gesto. O experimento sem filtros de Serviços teve 833 ms de Paint e 5.442 ms de trabalho acumulado, ante 714 ms e 4.537 ms no controle. Um par de amostras indica direção e pontos para investigar. A variabilidade e a abrangência dos seletores impedem atribuir o custo a um único filtro. [Traces brutos](evidence/traces/) · [Resumo dos experimentos](data/trace-before.json)

## 06 · JavaScript e CSS

O shell do portfólio passa a carregar somente a tela exclusiva da rota visitada. O prerender continua a produzir a tela completa. Os hints de módulo e estilo são gerados a partir do manifesto do Vite e entram no HTML para antecipar a transferência do chunk usado na hidratação. Hard e Soft Skills compartilham a tela e o histórico preserva a troca local. A pequena apresentação de preço continua compartilhada com as páginas de detalhe de serviços. Contato e Habilidades entregam a folha específica quando a página usa o componente. Mantive os estilos de header e catálogo no conjunto compartilhado, pois atendem a várias rotas e estados interativos.

A reação a ponteiro, a persistência de tema, a ajuda e as ações do cabeçalho continuam ligadas ao shell. O fluxo inicial das páginas estáticas permanece o ponto de entrada. [Módulos por rota](../../../src/route-screens.ts) · [Ponto de entrada](../../../src/main.tsx) · [Prerender](../../../src/prerender.tsx) · [Hints no build](../../../scripts/render.mjs)

No perfil B, a transferência de JS caiu de 161 para 123 kB na Home e em Projetos, de 168 para 134 kB na Trajetória e de 161 para 147 kB em Serviços. A CSS da Home caiu de 38,0 para 33,4 kB. OdontoFlow acrescentou cerca de 2,2 kB de JS repartido em dependências pequenas. O efeito no tempo de carregamento varia por rota. [Comparação por recurso](data/performance-comparison.csv)

A divisão adicionou de duas a seis requisições em rotas com módulos exclusivos. As faixas de LCP de Soft Skills, OdontoFlow e Trajetória EN se deslocaram para cima. A entrega de vários chunks e a ordem de descoberta dos recursos merecem profiling adicional nessas rotas. No cenário de Trajetória PT, as tarefas longas caíram de cinco para três e o tempo de trabalho acumulado de 3.003 para 2.591 ms, embora o LCP mediano tenha aumentado. [Bundle](data/bundle-analysis.json) · [Dados](data/performance-comparison.csv)

## 07 · Assets

Serviços e Contato recebem derivados de 800 px para o intervalo entre as variantes já existentes de 640 e 1.152 px. A capa de Projetos carrega sob demanda conforme a figura de desktop aparece na viewport. A dimensão intrínseca e a arte seguem as mesmas. As duas famílias de fonte continuam locais. As amostras PT/EN carregaram os subsets latinos quando usados. A revisão de fontes ficou limitada às variantes consumidas pelo navegador.

O inventário distingue tamanho publicado, gzip calculado em disco e bytes de rede observados. A rede inclui assets pedidos antes do término da janela de observação, incluindo partes abaixo da dobra elencadas pelo lazy loading nativo. [Inventário inicial](data/inventory-before.json) · [Inventário final](data/inventory-after.json) · [Transferência por rota](data/performance-comparison.csv)

## 08 · Bella Massa

Os derivados WebP preservam as proporções e dimensões das 14 fotografias do export. O build verifica o SHA-256 do PNG publicado e aplica o arquivo correspondente em HTML, JavaScript, CSS e dados de rota serializados. Se uma futura importação mudar uma foto, a correspondência volta ao PNG daquela importação até gerar seu WebP. O caminho sob `SITE_URL` passa pela mesma adaptação. O catálogo reutiliza os derivados da capa e da galeria. Os PNGs permanecem como fonte e seus endereços existentes continuam atendidos. O ambiente de desenvolvimento serve o export original. [Gerador](../../../scripts/optimize-portfolio-images.py) · [Manifesto dos derivados](../../../projects/padaria/optimized-images.json) · [Publicação do export](../../../scripts/prepare-bakery.mjs)

Foram analisados código e export publicado, e a conversão usou as cópias públicas existentes. A geração é opcional e o build normal reaproveita os derivados versionáveis. Para reproduzir a geração em um ambiente com Pillow, execute `py scripts/optimize-portfolio-images.py` antes de `pnpm build`. [Integridade antes](data/uploads-before.json) · [Integridade depois](data/uploads-after.json)

Os 14 derivados somam 1,37 MB, ante 21,14 MB dos PNGs. Na carga inicial do perfil B, a transferência de imagens caiu de 4,50 MB para 283 kB. No perfil C, o LCP caiu de 9,71 s para 3,85 s. O LCP simulado do Lighthouse subiu de 1,22 s para 3,83 s. A coleta Lighthouse registrou o croissant do loader como candidato em quatro execuções iniciais e o título da página em quatro execuções finais. Esse deslocamento de candidato limita a interpretação direta da diferença. As duas séries e o TBT mais alto permanecem registrados. [Imagens](data/asset-analysis.json) · [Lighthouse antes](evidence/lighthouse/before/) · [Lighthouse depois](evidence/lighthouse/after/)

O total de rede no perfil B caiu de 4,83 MB para 612 kB na demo e de 1,95 MB para 530 kB na Home. Na demo, as tarefas longas observadas caíram de 69 para 6 na mediana durante a janela de coleta. A abertura mais curta também reduziu essa janela. [Transferência e tarefas](data/performance-comparison.csv)

## 09 · Movimento

| Efeito | Implementação e ciclo de vida |
|---|---|
| Entrada e scroll reveal | CSS e propriedades de transform, opacidade e blur coordenadas por frame e observadores. O reveal responde às duas direções. |
| Parallax e proximidade | Ponteiro fino com RAF, localização da arte e sobreposição de letras. Preferência reduzida e aba invisível suspendem as reações. |
| Flip e expansão | As duas faces conservam transformação 3D, foco e blur de entrada. A expansão do catálogo usa animações Web Animations e cancela as anteriores ao substituir o estado. |
| Modais e prévias | Diálogos nativos, teclado e volta de foco. O iframe só monta quando a prévia abre e é removido ao fechar. O conteúdo das demos continua interativo. |
| Mascote | Posicionamento compacto ou flutuante por CSS. O observador liga a reação ao ponteiro ao acionador renderizado. Olhos CSS pausam com a aba invisível. |
| LogoLoop | Web Animations com pausa por visibilidade, foco e gesto, incluindo desfazer a inércia quando fora da tela. |
| Loaders | A entrada do portfólio sai ao hidratar. A duração de 800 ms em recarga segue a configuração solicitada e já testada. A Bella Massa mantém a identidade do carregamento própria do export. |

## 10 · Trajetória

A câmera, a narrativa e o relógio de aproximadamente dois segundos seguem o controlador de capítulos. Capítulos vizinhos já são preparados pelo controlador e a rota usa o WebGL como aprimoramento sobre o fundo CSS. A suíte de gesto verifica paradas intermediárias, profundidade, progressão por capítulo, inércia, reversão, teclado e texto por palavra. A validação de toque emulado, links diretos e leitura reaproveita os testes de regressão existentes. [Testes de Trajetória](../../../tests/journey.spec.mjs) · [Versões comparáveis em movimento](evidence/)

Em 20 passagens alternadas pelo teclado com CPU 4×, a duração foi de 2,09 a 2,24 s, com mediana de 2,16 s. Da ativação até o início da passagem, a mediana local foi de cerca de 11 ms. O heap ao fim foi de 4,0 MiB, ante 2,9 MiB na amostra inicial. A troca de aba deixou a página marcada como visível nos dois pontos medidos no Edge headless. O ensaio não confirmou o comportamento com a janela minimizada. [Passagens e ciclo de vida](data/interaction-results.json)

## 11 · WebGL e Liquid Glass

A iluminação é inicializada depois do carregamento do documento, em uma janela ociosa, e não cria contexto em movimento reduzido. A rota continua com o fundo CSS até o primeiro frame ou quando o contexto falha. O shader reutiliza uniforms constantes entre frames, cancela seu RAF quando a camada ou a aba deixa de ser visível e mantém a resolução e os parâmetros de cor. Em ponteiro primário grosso, a cadência dos draws decorativos fica limitada a cerca de 30 por segundo. O controlador da história continua independente. Contexto perdido volta para o fundo CSS e a recuperação recompila os recursos.

Os filtros do Liquid Glass e os da câmera continuam com o tratamento original. O experimento que desabilitou filtros em Serviços não sustentou a retirada como melhoria. [Inicialização](../../../src/journey-lighting.tsx) · [Renderizador](../../../src/light-rays.tsx) · [Medições de renderização](data/trace-after.json)

Na janela de 1,6 s com ponteiro grosso, os draws caíram de 122 para 41, e o p95 do intervalo de RAF permaneceu em cerca de 13,4 ms. O trabalho acumulado do cenário caiu de 4.594 ms para 3.424 ms. Na amostra desktop padrão, o p95 passou de 13,4 para 13,5 ms e os intervalos acima de 25 ms foram de um para três. Cada comparação de trace usa uma amostra por variante. [Antes](data/trace-before.json) · [Depois](data/trace-after.json)

## 12 · Memória e ciclo de vida

A coleta por CDP amostra heap e contadores DOM antes, aos 5, 10 e 20 ciclos e após 700 ms. Os fluxos são projeto, galeria, prévia interativa, serviço, mascote, tema e navegação com troca de idioma. Frames e páginas registram a quantidade ativa do ponto de vista do Playwright. Documentos internos CDP contam objetos residentes do renderer, inclusive após uma navegação. O aumento amostrado em prévias e navegação exige um perfil de retenção e mais tempo de observação para determinar a causa. [Antes](data/memory-before.json) · [Depois](data/memory-after.json)

Após 20 ciclos, o heap da prévia ficou em 25,5 → 26,2 MiB, com um frame ativo após os fechamentos. O fluxo de navegação ficou em 35,4 → 30,9 MiB e o de Serviços em 8,9 → 7,2 MiB. Essas são amostras de heap sem coleta forçada.

## 13 · Instabilidade cross-browser

A matriz de 33 execuções passou com dois workers e zero retries, com 11 aprovações em cada motor. Ela cobre o menu em inglês em Firefox e WebKit, os cenários históricos de navegação e as correções de reflow, toque, foco e menu em paisagem da 11.2. Os sintomas anteriores não ocorreram nessa execução e sua causa permanece indeterminada. [Matriz](data/cross-browser.json)

O menu em inglês passou também em seis execuções com um worker, duas por motor, com tracing ligado e zero retries. As execuções em sequência e com concorrência controlada dão cobertura adicional aos sintomas registrados. [Rodada isolada](data/menu-isolated.json) · [Traces](evidence/traces/)

No Edge com CPU 4×, três toques em Projects partiram do contato em inglês, chegaram a `/en.html#portfolio` e deixaram foco em `portfolio`. O registro inclui o estado do menu e as tarefas longas da página de destino. A limitação CDP desse ensaio se aplica ao motor Chromium. [Toque com CPU limitada](data/menu-cpu4.json)

## 14 · Orçamentos de performance

As metas de referência são Lighthouse ≥90, LCP ≤2,5 s, TBT ≤200 ms e CLS ≤0,1. O perfil restrito é usado para observar direção e preservação da funcionalidade. O orçamento local de entrega separa gzip de JS/CSS por rota dos indicadores observacionais de rede, imagens e thread principal. O verificador de build é determinístico e os novos testes usam presença ou ausência de recursos e carregamento real de imagens. [Orçamento](data/performance-budgets.json) · [Verificador](scripts/check-budgets.mjs) · [Testes de performance](../../../tests/performance.spec.mjs)

## 15 · Comparação visual

As capturas pareadas cobrem Home, Trajetória, Projetos, Serviços, Hard e Soft Skills, Contato, HS Imãs, OdontoFlow, Bella Massa, mascote, projeto expandido e galeria. Há amostras desktop, tablet e celular em tema claro e escuro. Os quadros adiantado e reverso da Trajetória são aproximados a partir do mesmo intervalo após a ativação. A renderização pode variar conforme o instante da captura, especialmente em arte em movimento. [Referências](evidence/before/) · [Versão otimizada](evidence/after/)

Dos 18 pares, 11 foram idênticos na comparação dos arquivos decodificados. A Bella Massa carregada teve diferença média de 0,72 em 255 níveis por canal. As maiores diferenças ocorreram na iluminação da Trajetória e em quadros intermediários de movimento. [Comparação](data/visual-comparison.json)

## 16 · Testes

| Verificação | Resultado |
|---|---|
| Lint, typecheck e build | Aprovados |
| Regressão global Edge | 79 aprovados, incluindo três novos testes de performance |
| Unitários e importação | 2 e 4 aprovados, respectivamente |
| Rotas e HTTP local | 58 verificações aprovadas, incluindo dois endereços inexistentes com HTTP 404 |
| Orçamentos de entrada | 10 verificações aprovadas |
| Integridade | SHA-256 agregado idêntico nos 182 arquivos conferidos em `uploads/` |

As verificações de rede confirmam que a Home dispensa os módulos exclusivos de outras telas, que a Trajetória com movimento reduzido dispensa o shader e que a Bella Massa hidrata e carrega as fotografias WebP. A suíte global inclui teclado, toque, temas, traduções, retrocesso, filtros, preços, galerias, loaders e contato com o envio EmailJS interceptado. [Regressão global](data/regression-after.json) · [Rotas](data/routes-after.json) · [Build](data/build-after.txt) · [Lint](data/lint-after.txt) · [Typecheck](data/typecheck-after.txt) · [Unitários](data/test-unit-after.txt) · [Importação](data/test-projects-after.txt) · [Orçamentos](data/budget-check.json)

## 17 · Backlog atualizado

Os 17 registros das etapas anteriores continuam no histórico. AUD-PERF-001 está parcialmente tratado e aberto. Os pontos residuais incluem TBT, acréscimo de requisições das rotas divididas, retenção de objetos em ciclos da prévia e repetição em hardware físico. Campo e publicação permanecem fora das medições locais. [Estados dos registros](data/issues-status.json)

## 18 · Arquivos alterados

| Grupo | Arquivos |
|---|---|
| Entrada, prerender e entrega de rota | `src/main.tsx`, `src/App.tsx`, `src/route-screens.ts`, `src/prerender.tsx`, `vite.config.ts`, `scripts/render.mjs` |
| Telas e estilos | `src/contact-page.tsx`, `src/skills-page.tsx`, `src/skills-page.css`, `src/premium.css`, `src/services-store.tsx`, `src/service-price.tsx` |
| Iluminação e motion | `src/journey.tsx`, `src/journey-lighting.tsx`, `src/light-rays.tsx`, `src/motion.ts` |
| Assets e demo | `src/profile.ts`, `src/portfolio-projects.ts`, `scripts/prepare-bakery.mjs`, `scripts/optimize-portfolio-images.py`, `projects/padaria/optimized-images.json` e WebPs derivados em `public/images/` |
| Validação | `tests/performance.spec.mjs`, scripts, dados e evidências desta auditoria |

## 19 · Limitações

Os experimentos de RAF e de limitação de CPU usam o mesmo computador e sua GPU. Comportamento térmico, toque em hardware, Safari físico, memória de GPU, desempenho em campo e rede de produção seguem fora do conjunto medido. O Lighthouse e o CDP têm métodos distintos para coletar suas métricas. A atribuição individual de hidratação, rasterização e trabalho de GPU requer instrumentação adicional. A proteção de origem cobre 182 arquivos de documentação, código, assets e export, excluindo metadados Git, caches de Next e dependências instaladas.

## 20 · Próxima fase

As pendências de performance desta etapa concentram-se nos pontos acima das metas e nas retenções a investigar com perfis de heap e aparelhos físicos. Uma futura verificação pode estabelecer dados de campo de LCP, CLS e INP e contrastar os resultados com a entrega no host definitivo. Este relatório registra trabalho local.
