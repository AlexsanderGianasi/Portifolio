# Portfólio 11.3.1 · Runtime e recuperação de performance

Auditoria local de 13 de dezembro de 2026. Referência inicial em `fa8b1ca` com as alterações locais posteriores à 11.3. A árvore, os dados históricos e os projetos recebidos foram tratados como evidência. O status inicial, a identificação dos HTML servidos e os SHA-256 permitem conferir as comparações. [Git inicial](data/git-before.txt) · [Build inicial](data/build-before.txt) · [Identificação dos builds](data/benchmark-validation.json)

**Etapa parcialmente concluída. AUD-PERF-001 permanece aberto.** As medições delimitam por que o TBT Lighthouse difere tanto do custo medido em CDP e confirmam duas reduções de trabalho no shell. As metas de Lighthouse e TBT ainda estão fora do alcance nas medianas de referência. [Resultados](data/performance-comparison.csv) · [Backlog](data/issues-status.json)

## Discrepância entre 11.0 e 11.3

| Parâmetro | 11.0 | 11.3 |
|---|---|---|
| Lighthouse e navegador | 13.8.0, Edge 159 headless | 13.8.0, Edge 159 headless |
| Form factor, método e CPU | Mobile, simulate, 4× | Mobile, simulate, 4× |
| Tela | 412 × 823, DPR 1,75 | 390 × 844, DPR 2 |
| Simulação de rede, RTT e download | 150 ms, 1.638,4 kbit/s | 150 ms, 1.600 kbit/s |
| Parâmetros de aplicação direta presentes no LHR | 562,5 ms, 1.474,56 / 675 kbit/s | 150 ms, 1.600 / 800 kbit/s |
| Coleta Lighthouse | CLI, todas as categorias, uma execução por rota | API Node, categoria performance, três a cinco por rota |
| Janela configurada | FCP até 30 s, load até 45 s, critérios de silêncio de 1 s | Mesmos valores |
| Fim observado do trace, Home | 1.879 ms | 3.927 ms na primeira execução pré-11.3 |
| Fim observado do trace, Serviços | 1.924 ms | 3.990 ms na primeira execução pré-11.3 |

Os dois relatórios registram reset de storage habilitado. Ambos identificam Windows NT 10.0 no user agent. O host atual informa Windows 11, Xeon E5-2620 v3, Edge 159.0.4402.55 e NVIDIA GTX 960 via ANGLE Direct3D11. O LHR antigo não registra a aceleração efetiva nem a atividade simultânea de outros processos. A 11.0 descreve outras coletas entre amostras. As portas originais de preview também diferem. As latências de aplicação direta registradas no LHR pertencem a parâmetros distintos do RTT usado na simulação. [LHRs extraídos](data/lighthouse-config-comparison.json) · [11.0](../portfolio-11/10-PERFORMANCE.md) · [11.3](../portfolio-11-3/RELATORIO-CONSOLIDADO-11-3.md)

O commit registrado na 11.0 tinha alterações locais. Entre as três árvores Git conferidas, a mais próxima foi `2d698d4`, com 27 dos 29 arquivos alterados byte a byte iguais e divergências em `src/commercial.ts` e `src/project-expanded.tsx`. O build original permanece sem identificação suficiente para reprodução exata. A repetição 11.0 usa a tela e o throttle do LHR no build posterior à 11.3, via API Node e com todas as categorias. Ela mede o efeito do perfil sobre o mesmo build. A pontuação histórica de uma execução fica como referência contextual. [Comparação de árvores Git](data/historical-snapshot.json)

| Rota | 11.0 original | Pré-11.3 simulado | Pós-11.3 simulado histórico | Pós-11.3 repetido, simulado | Pós-11.3 repetido, DevTools | Pós-11.3 com perfil 11.0 |
|---|---:|---:|---:|---:|---:|---:|
| Home | 96 / 208 ms | 61 / 6.740 ms | 61 / 6.536 ms | 61 / 6.531 ms | 63 / 1.717 ms | 66 / 4.490 ms |
| Trajetória | 77 / 866 ms | 57 / 6.780 ms | 61 / 4.555 ms | 61 / 4.283 ms | 66 / 1.607 ms | 65 / 4.662 ms |
| Serviços | 86 / 499 ms | 59 / 7.141 ms | 62 / 7.229 ms | 62 / 6.821 ms | 54 / 2.416 ms | 63 / 5.655 ms |
| Contato | 91 / 266 ms | 77 / 688 ms | 73 / 1.205 ms | 71 / 2.315 ms | 63 / 1.586 ms | 80 / 788 ms |

Cada célula mostra pontuação / TBT. A repetição do perfil 11.0 mantém segundos de TBT na Home, na Trajetória e em Serviços. Em Contato, cinco execuções desse perfil no mesmo build variaram de 115 a 2.191 ms, incluindo uma execução de 290 ms próxima à histórica. O modo DevTools reduziu o TBT observado em relação ao simulado nessas quatro rotas, com pontuação dependente também das métricas de carregamento. As diferenças de configuração são reais. A duração da coleta e o comportamento de composição também variaram, e o material disponível não permite repartir a diferença histórica completa por causa. [Amostras iniciais](data/lighthouse-before.json) · [Repetições adicionais](data/lighthouse-before-extra.json) · [CSV](data/performance-comparison.csv)

## Thread principal e composição

| Rota | Maior tarefa no primeiro trace Lighthouse simulado | CPU da thread | Sobreposição no compositor | Maior tarefa no primeiro trace CDP direto |
|---|---:|---:|---:|---:|
| Home | 1.153 ms | 0,25 ms | 1.152 ms | 1.012 ms, com 838 ms em Layout |
| Trajetória | 924 ms | 0,25 ms | 546 ms no maior intervalo | 643 ms, com 514 ms em Layout |
| Serviços | 1.623 ms | 0,30 ms | 1.604 ms | 978 ms, com 730 ms em Layout |

As tarefas Lighthouse começaram cerca de 1,06–1,08 s após a navegação. Na Home, os eventos de apresentação de FCP e LCP aparecem no fim da tarefa de 1.153 ms. O mesmo relatório associa uma tarefa não atribuída de 4.611 ms ao cálculo simulado de TBT de 4.669 ms. A diferença entre tempo de parede e CPU da thread, somada à atividade de composição simultânea, delimita o peso de espera nesse recorte. O trace confirma sobreposição temporal e o LHR registra a amplificação na simulação. A identificação de um efeito CSS, da GPU ou do driver como causa única exigiria isolamento adicional. [Trace Lighthouse Home](evidence/before-home-simulate-1-trace.json.gz) · [Análise por tarefa](data/main-thread-analysis.json)

No piloto controlado de renderizador da Home, o Lighthouse simulado com `--use-angle=swiftshader` registrou 4.918–7.193 ms, mediana de 6.208 ms. A configuração usual registrou 4.669–7.742 ms, mediana de 6.531 ms. As faixas sobrepostas e as pontuações de 61–66 na variante deixam a causa específica da espera em aberto. [Execuções do renderizador](data/lighthouse-gpu.json)

Há também custo de aplicação e layout em CDP. Tarefas de layout de documento precedem a avaliação do chunk principal. Após a avaliação aparecem callbacks do runtime com mais layout e recálculo, incluindo 266 ms de UpdateLayoutTree em uma tarefa de Serviços. Uma URL do runtime React identifica o agendador, com confiança limitada para os componentes dentro dele. O relatório JSON guarda dez tarefas em cada trace, tempo relativo, CPU quando disponível, eventos aninhados, URLs e sobreposição com outras threads. [Home](evidence/before-home-direct-1-trace.json.gz) · [Trajetória](evidence/before-journey-direct-1-trace.json.gz) · [Serviços](evidence/before-services-direct-1-trace.json.gz)

## Instrumentação e coleta

A metodologia CDP de 11.3 usa contexto novo, cache HTTP frio e observadores registrados antes da navegação. Ela espera `load + 950 ms` e lê o último LCP entregue. O coletor desta etapa registra esse corte em paralelo e observa 8 s desde a navegação. Após a janela, abre o menu mobile, registra seu estado e mede eventos durante a interação. Um perfil direto aplica 4× e 150 ms com 200.000/100.000 B/s. Outro mantém a mesma viewport sem limitação. Cada mediana conserva seu perfil e sua fase. [Coletor](scripts/collect.mjs) · [Matriz](data/benchmark-validation.json)

O piloto forçou layout ao ler dimensões de candidatos LCP. O coletor corrigido usa o tamanho informado pela API, o elemento, a URL e as dimensões naturais quando disponíveis. O piloto ficou identificado à parte. A instrumentação de aplicação só marca eventos quando `window.portfolioStartupTiming` está habilitado antes dos módulos. O retorno de `hydrateRoot` e o commit observado no ref do shell têm marcas distintas. O efeito de motion tem marcas próprias, assim como tema, mascote, solicitação/resolução de WebGL e dispensa do loader. FCP e os candidatos LCP vêm das APIs do navegador. A medição até o primeiro commit inclui tempo de agendamento. Atribuição de CPU exclusiva de React exigiria profiling adicional. [Piloto](data/cdp-pilot.json) · [Hidratação](data/hydration-analysis.json)

O excesso acima de 50 ms por Long Task entre FCP e 8 s é um indicador CDP local. TBT Lighthouse adota seu próprio intervalo e, no modo simulado, seu próprio modelo. No CDP direto de referência, o excesso mediano foi de 1.237 ms na Home, 679 ms na Trajetória, 610 ms em Serviços e 513 ms em Contato. No CDP sem limitação, foram 56, 29, 51 e 0 ms. Estes valores descrevem cenários de laboratório específicos. [Séries de referência](data/performance-before.json)

## Mudanças de aplicação

- O marcador do cabeçalho é renderizado pelo CSS a partir de 57 rem. A versão anterior media o item ativo e observava a navegação também em viewport compacta. O efeito passou a observar e medir apenas no intervalo em que o marcador existe. A mudança de breakpoint atualiza a decoração e mantém o acionador e o foco do menu. [Código](../../../src/motion.ts) · [Medição de geometria](data/hydration-analysis.json) · [Redimensionamento](data/responsive-marker.json)
- O Contato sem query ou fragmento gerava uma segunda renderização da raiz porque o snapshot da URL mudava de vazio para o endereço completo. O link traduzido já era o mesmo. A leitura agora mantém o snapshot inicial nesse caso. Intenção, âncora e URL de erro permanecem cobertas pelo fluxo de navegação. [Código](../../../src/App.tsx) · [Contagem de commits e destinos](data/hydration-analysis.json)

O diagnóstico React contou 2 → 1 commits no Contato simples, 2 → 2 com fragmento e 3 → 3 com intenção. As três variantes mantiveram o destino de idioma e passaram de duas leituras de largura da navegação compacta para zero. A observação de commit rodou à parte, com o hook do DevTools e uma janela após a carga. Os tempos desse diagnóstico não entram na matriz de performance. [Contagem anterior](data/react-commits-before.json) · [Contagem posterior](data/react-commits-after.json)

Em CDP direto, as medianas de chamada até retorno de `hydrateRoot` ficaram entre 9 e 11 ms nas quatro rotas prioritárias. Até o commit observável foram 492 ms na Home, 177 ms na Trajetória, 261 ms em Serviços e 165 ms em Contato. A inicialização de motion após o commit levou, respectivamente, 24, 330, 20 e 22 ms. A Trajetória faz leituras geométricas antes e depois de ativar o modo cinematográfico, além da preparação dos capítulos adjacentes. Em uma amostra, o primeiro draw WebGL ocorreu quase 7 s desde a navegação, depois de o conteúdo principal já ter produzido um candidato LCP. As 45 navegações CDP finais terminaram sem erro de página ou console capturado. [Marcas e erros](data/hydration-analysis.json) · [Controlador da Trajetória](../../../src/journey-stage.ts)

## Caminho crítico e Bella Massa

Na primeira amostra direta, os chunks de Trajetória, Serviços e Habilidades são descobertos aproximadamente entre 250 e 320 ms, quase no mesmo lote do shell. O módulo principal e o runtime compartilhado terminam mais tarde. O waterfall sustenta concorrência de transferência e alguns custos adicionais de avaliação. Os traces observados não mostram uma cadeia serial de descoberta para esses módulos específicos. A Trajetória EN e Habilidades conservam o candidato de imagem, com variação detectável entre amostras. A foto de Projetos começa bem mais tarde na primeira amostra porque é carregada sob demanda. [Candidatos e waterfalls](data/critical-path-analysis.json) · [Bundle 11.3](../portfolio-11-3/data/bundle-analysis.json)

| Rota | Hints atuais | Hints descobertos antes | Amostras por variante |
|---|---:|---:|---:|
| Trajetória EN/light | 2,060 s | 2,044 s | 3 |
| Soft Skills | 1,824 s | 1,632 s | 5 |
| OdontoFlow | 1,244 s | 1,236 s | 3 |

O teste de ordem interceptou o HTML tanto no controle quanto na variante. Os campos são medianas de LCP e pertencem a esse ensaio. Em Soft Skills, a segunda rodada trouxe uma execução de 2,580 s com hints antecipados, frente a 2,480 s de máximo no controle completo. A mediana sugere uma direção para um pré-carregamento de CSS que preserve a ordem da cascata. O ensaio avaliou a entrega atual e a revisão dos hints. Agrupamento e reversão localizada de chunks permanecem como alternativas para uma investigação com evidência de espera na transferência ou avaliação dos módulos. A divisão atual continua em uso. [Primeira rodada](data/chunk-experiments.json) · [Confirmação de Soft Skills](data/chunk-experiments-extra.json)

A maior mudança de interpretação foi na Bella Massa. As três amostras do mesmo build devolveram LCP de 2.148–2.180 ms no corte anterior e 5.152–5.468 ms até 8 s. O candidato mudou de `DIV.bakery-loading-croissant` para `H1`. O croissant medido pertence ao script auxiliar do portfólio, que encerra o overlay após 3 s, ou por teclado. O loader do código recebido é outra implementação, desabilitada no modo demo. O HTML servido já inclui o título com opacidade inicial zero para a entrada do hero. O evento `bella-massa-ready` já sinaliza o commit usado pelo catálogo de avaliações. Esses pontos permitem medir separadamente o custo do overlay auxiliar e a apresentação do título. O ensaio de assets verificou os 14 SHA-256, a substituição no caminho sob SITE_URL e o fallback em uma cópia de teste isolada. [LCP e tarefas](data/critical-path-analysis.json) · [Script auxiliar](../../../public/projects/padaria/portfolio-extras.js) · [Validação dos assets](data/bakery-assets.json) · [Pipeline](../../../scripts/prepare-bakery.mjs)

## Resultados comparativos

Os dados brutos e agregados distinguem as condições de 11.0, a referência anterior à 11.3, seu resultado e a etapa atual. O CSV preenche as colunas históricas somente para a família de perfis correspondente. Repetições em outra data e com outro build ainda dependem do estado do host. A janela fixa de 8 s tem uma série própria. [CSV](data/performance-comparison.csv) · [Referência](data/performance-before.json) · [Candidato](data/performance-after.json)

| Rota | LCP CDP 8 s, referência → candidato | Bloqueio CDP 8 s, referência → candidato |
|---|---:|---:|
| Home | 1,864 → 1,860 s | 1.237 → 617 ms |
| Trajetória | 2,848 → 2,852 s | 679 → 713 ms |
| Serviços | 2,500 → 3,212 s | 610 → 640 ms |
| Contato | 2,880 → 2,944 s | 513 → 482 ms |
| Projetos | 3,068 → 2,868 s | 889 → 768 ms |
| Hard Skills | 2,152 → 2,148 s | 478 → 459 ms |
| Soft Skills | 2,020 → 2,020 s | 366 → 351 ms |
| HS Imãs | 1,908 → 1,912 s | 692 → 649 ms |
| OdontoFlow | 1,556 → 1,552 s | 434 → 442 ms |
| Bella Massa | 5,216 → 5,196 s | 885 → 813 ms |
| Trajetória EN/light | 2,764 → 2,100 s | 646 → 663 ms |

São três amostras por fase, no perfil direto. Os intervalos se sobrepõem em Serviços, onde a mediana de LCP subiu 712 ms e o tempo total de tarefa mediano no corte histórico continuou em aproximadamente 3,52 s. A melhora de mediana da Home e o deslocamento da Trajetória EN também precisam ser lidos com sua dispersão. Hard, Soft e OdontoFlow ficaram próximos da linha de base pós-11.3. O ganho localizado de trabalho do shell é reproduzível no diagnóstico estrutural. A amostra de carga não sustenta atribuir as mudanças de pontuação ou de LCP a esse ajuste. [Séries e intervalos](data/performance-comparison.csv)

| Rota | Lighthouse simulado, referência → candidato | TBT | LCP |
|---|---:|---:|---:|
| Home | 61 → 61 | 6.531 → 6.277 ms | 2,364 → 2,352 s |
| Trajetória | 61 → 61 | 4.283 → 4.541 ms | 2,855 → 2,865 s |
| Serviços | 62 → 63 | 6.821 → 6.679 ms | 2,340 → 2,341 s |
| Contato | 71 → 75 | 2.315 → 1.052 ms | 1,065 → 2,340 s |

O TBT de Contato caiu na mediana, com dispersão e mudança do LCP Lighthouse no mesmo conjunto. Pontuação ≥90 e TBT ≤200 ms continuam fora das medianas simuladas das quatro rotas. Home, Serviços e Contato atingiram LCP ≤2,5 s nesse perfil. O CLS final ficou abaixo de 0,1 nas séries ensaiadas. A navegação sem limites artificiais também registrou LCP abaixo de 2,5 s nas quatro rotas prioritárias. O INP de campo depende de publicação e telemetria. [Lighthouse final](data/lighthouse-after.json) · [Metas](data/performance-budgets.json)

Os dez limites estáticos de JS/CSS e os limiares CDP de acompanhamento passaram com os valores anteriores. Home e Projetos transferiram 123.002 bytes de JS na mediana, 231 bytes acima da referência. A Bella Massa manteve 282.727 bytes de imagens no corte histórico, com as mesmas imagens servidas. [Orçamentos conferidos](data/budget-check.json)

## Comparação visual

O recorte de 22 pares cobre mobile de 390 px e desktop de 1.440 px no Edge, com movimento reduzido. Dezesseis pares foram idênticos. Quatro diferiram em um ou dois pixels. Os dois pares da Bella Massa diferiram em 7,39% e 13,39% porque o texto do hero foi capturado em estados de entrada distintos. O HTML da demo tem o mesmo SHA-256 nos dois previews. O recorte reduzido confere a composição estática. A execução cinemática é examinada no navegador com movimento habilitado. [Pares de captura](evidence/) · [Comparação pixel a pixel](data/visual-comparison.json)

## Regressão e integridade

Lint, typecheck e build passaram em Node.js 24.13.1 e pnpm 12.23.0. Passaram os dois testes unitários, os quatro testes de importação, os 79 testes globais no Edge e os 33 da matriz Chromium, Firefox e WebKit. As matrizes foram executadas com dois workers e zero retries. O envio EmailJS foi interceptado pelos testes. [Resultados](data/test-results.json) · [Build](data/build-after.txt) · [Edge](data/e2e.json) · [Três motores](data/cross-browser.json)

O fingerprint dos 182 arquivos-fonte corresponde ao registrado na 11.3. A conferência desta etapa também inclui 30.983 arquivos regulares de todo o diretório de uploads, com o mesmo SHA-256 agregado antes e depois. O material recebido foi lido para diagnóstico. [Antes](data/uploads-before.json) · [Depois](data/uploads-after.json)

## Retenção e ciclo de vida

| Fluxo | Inicial | Aquecimento, 1 ciclo | 20 ciclos | 50 ciclos | Após 3 s de repouso | Após GC diagnóstico |
|---|---:|---:|---:|---:|---:|---:|
| Prévia interativa | 2,33 MiB | 6,68 MiB | 32,39 MiB | 66,60 MiB | 66,63 MiB | 4,28 MiB |
| Navegação com troca de idioma | 2,43 MiB | 7,22 MiB | 57,86 MiB | 122,74 MiB | 59,08 MiB | 2,98 MiB |

A prévia fechada manteve zero iframes no DOM e um frame ativo ao longo dos 50 ciclos. Após GC, o contador de nós caiu de 16.497 para 911 na prévia e de 92.461 para 1.924 na navegação. Os snapshots mostram um `div.portfolio-proximity-ink` desvinculado no aquecimento e no fim dos dois percursos. Um listener de media query conserva o recipiente reaproveitado pelo efeito de proximidade, com 104 bytes rasos e 280 bytes retidos na aproximação pelo grafo de referências fortes. A navegação também terminou com um `div` genérico de 136 bytes retidos, com caminho via getter do radio de tema e `CSSStyleDeclaration`. A evidência aponta crescimento temporário antes da coleta e retenção pequena, sem acumulação comprovada de subárvores do iframe nesses ensaios. [Contadores e caminhos](data/heap-analysis.json) · [Snapshots e amostras de alocação](evidence/) · [Efeito de proximidade](../../../src/variable-proximity.ts)

## Experimento de apresentação na Bella Massa

O controle e a variante serviram o mesmo export e interceptaram o mesmo script auxiliar. Dispensar o croissant no evento de prontidão manteve o LCP em cerca de 5 s. Com três amostras por variante, as medianas foram 5.000 ms no controle e 5.056 ms na variante. O evento ocorreu por volta de 3,6 s e o último candidato apareceu mais de um segundo depois. A variante ficou restrita à coleta. O caminho do título começa com opacidade zero no HTML da demo e continua como alvo para investigar em trabalho autorizado no original. [Experimento](data/bakery-loader-experiment.json)

## Motion e visibilidade real

Desabilitar o contexto WebGL zerou os draws da Trajetória, ante mediana de 51 até 8 s. O excesso de tarefas longas passou de 681 para 671 ms e o LCP de 2,828 para 2,156 s, com faixas sobrepostas. A inicialização WebGL ocorre depois do primeiro conteúdo nos traces. Esse ensaio de três amostras por variante não liga a diferença de LCP ao shader. A cadência reduzida em ponteiro grosso, o fallback CSS e as transições de capítulo permanecem na implementação. [WebGL isolado](data/motion-experiments.json) · [Marcas da inicialização](data/hydration-analysis.json)

Em Serviços, a retirada experimental de `backdrop-filter` teve mediana de LCP de 2,556 s ante 3,048 s no controle. O excesso de tarefas longas foi de 587 ante 606 ms. As amostras de LCP se sobrepõem e há uma execução alta no controle. A comparação não sustenta alterar o Liquid Glass para obter a diferença observada. [Filtro isolado](data/filter-experiments.json)

O Edge com janela conservou o capítulo Minecraft ao trocar de aba e ao minimizar. Com os argumentos de desativação do gerenciamento de abas em segundo plano removidos, a janela registrou estado `minimized`, mas o documento continuou `visible`. O WebGL desacelerou durante a troca e voltou a desenhar, sem emissão confirmada de `visibilitychange`. Suspensão pelos eventos reais de visibilidade segue pendente em outra sessão ou aparelho. [Primeiro ensaio](data/visibility.json) · [Ensaio com configuração nativa](data/visibility-native.json)

## Pendências de aceite

- Repetir os casos de composição em outro hardware ou sessão e instrumentar a entrada do modo cinematográfico para separar o layout anterior à troca de modo de sua medição posterior. O uso de memória e as transições da Trajetória foram avaliados localmente. Toque, GPU e suspensão em aparelhos físicos permanecem pendentes.
- Repetir LCP de Serviços e Trajetória EN em uma série independente. As faixas atuais ainda incluem execuções sobrepostas. Um teste de preload que preserve a cascata e um trace com atribuição por módulo podem fundamentar mudanças em Habilidades.
- A melhora do título na Bella Massa passa por sua própria inicialização e animação. Uma mudança no original ou a geração de outro export exige autorização específica.
- A validação em rede publicada, domínio final e coleta de INP de campo depende da publicação autorizada. [Estado da auditoria](data/issues-status.json)

## Reprodução

Use Node.js 24, pnpm e um preview local do build estático. Rode a coleta em sequência, com o navegador dedicado e sem o build ou os testes concorrentes. Os LHRs completos das fases anteriores permanecem em seus diretórios originais. Os nomes `before` e `after` identificam dois builds. Preserve os arquivos de cada execução antes de repetir uma fase, pois o coletor grava os resultados no diretório desta auditoria.

```powershell
pnpm build
pnpm preview --host 127.0.0.1 --port 4594 --strictPort --bypass-lock
```

```powershell
$audit = 'docs/audits/portfolio-11-3-1/scripts'
node "$audit/history.mjs" before
node "$audit/collect.mjs" cdp before 3 home,journey,services,contact,projects,hard,soft,hs,odonto,bella,journeyEN
node "$audit/collect.mjs" lighthouse before 3
node "$audit/summarize.mjs"
node "$audit/budgets.mjs"
```

O Lighthouse e o chrome-launcher são carregados do diretório externo apontado por `AUDIT_TOOLS`. O padrão é `portfolio-11-tools/node_modules` no diretório temporário. Os demais coletores usam as dependências do projeto. Nenhuma validação do build executa o código que reside em uploads.
