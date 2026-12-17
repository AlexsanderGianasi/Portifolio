# Performance e runtime

**AUD-PERF-001 permanece aberto.** Em CDP direto, a mediana de LCP ficou acima de 2,5 s em Trajetória PT/EN, Projetos, Contato e Bella Massa. O CLS máximo do recorte foi 0,02. A duração dos eventos de menu em laboratório chegou a 216 ms na mediana da Home. O percentil 75 de INP de campo está indisponível para este candidato. [Dados agregados](data/performance-summary.json) · [Core Web Vitals](https://web.dev/articles/vitals)

## Protocolos e comparabilidade

| Etapa | Condição e uso |
| --- | --- |
| 11.0 | Lighthouse 13.8.0 simulado, navegação de laboratório fria, tela móvel 412 × 823, com parâmetros do LHR. A 11.7 repetiu essa configuração, em outra execução do navegador. |
| 11.3 | Organizou Lighthouse simulado, Lighthouse com DevTools e CDP direto em séries separadas. Transferência, runtime e orçamentos foram preservados como referências por perfil. |
| 11.3.1 | CDP direto a 390 × 844, DPR 2, rede de 150 ms com 200.000/100.000 bytes/s e CPU 4×; janela fixa de 8 s e corte histórico mais curto registrados separadamente. |
| 11.4 a 11.6 | Guardrails com CDP direto 11.3 B e observação `load + 950 ms`. A duração do corte varia com a carga. |
| 11.7 | Edge 159.0.4402.55 headless no Windows 11, Xeon E5-2620 v3, ANGLE/D3D11 e GTX 960. Contexto novo e cache desabilitado por navegação. CDP direto escuro em PT e claro em Trajetória EN. Rodada sem limites artificiais também é fria. Lighthouse simulado e DevTools medidos em perfis isolados. |

As amostras posteriores partem da mesma família de configuração quando assinalado. Versão, carga do host e servidor local limitam a comparação causal. A cobertura de cache ficou restrita a carregamentos frios. TBT pertence ao cálculo Lighthouse. A coluna de bloqueio CDP soma o excesso acima de 50 ms das tarefas após FCP dentro da janela de observação. [11.0](../portfolio-11/10-PERFORMANCE.md) · [11.3](../portfolio-11-3/RELATORIO-CONSOLIDADO-11-3.md) · [11.3.1](../portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md) · [Host](data/host.txt) · [Definição de TBT](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time)

## CDP direto · oito segundos

Tempos em ms. A dispersão é o desvio-padrão populacional das amostras executadas, sem inferência sobre usuários. A coluna 11.3.1 recupera a mediana pós-ajustes do perfil direto de oito segundos. FCP, TTFB, transferência, requisições, tarefas e quadros longos têm distribuição no JSON. O TTFB mediano ficou entre 152,9 ms e 153,5 ms no ambiente local limitado.

| Rota | n | LCP 11.3.1 | LCP 11.7 mediana [mín–máx] | Dispersão | FCP | Bloqueio CDP | CLS máx | Candidato final |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Home | 5 | 1.860 | 1.844 [1.780–2.372] | 221,47 | 1.324 | 499 | 0 | IMG |
| Trajetória PT | 5 | 2.852 | 2.764 [2.248–2.840] | 259,09 | 1.328 | 672 | 0,01 | IMG |
| Trajetória EN | 3 | 2.100 | 2.760 [2.732–2.816] | 34,92 | 1.320 | 612 | 0,02 | IMG |
| Projetos | 3 | 2.868 | 2.604 [2.028–2.860] | 347,94 | 1.136 | 742 | 0 | IMG de capa |
| Hard Skills | 3 | 2.148 | 2.132 [2.128–2.156] | 12,36 | 1.436 | 362 | 0 | IMG |
| Soft Skills | 3 | 2.020 | 2.000 [1.960–2.008] | 21,00 | 1.316 | 305 | 0 | IMG |
| Serviços | 5 | 3.212 | 2.464 [2.460–3.440] | 390,41 | 1.364 | 588 | 0,01 | IMG |
| Contato | 3 | 2.944 | 2.896 [2.420–2.896] | 224,39 | 1.324 | 425 | 0 | IMG |
| HS Imãs | 3 | 1.912 | 1.912 [1.876–2.092] | 94,49 | 1.312 | 631 | 0 | IMG |
| OdontoFlow | 3 | 1.552 | 1.548 [1.544–1.564] | 8,64 | 1.104 | 423 | 0 | IMG |
| Bella Massa | 5 | 5.196 | 5.152 [5.132–5.192] | 19,82 | 1.776 | 566 | 0 | H1 |

Serviços atinge a meta de LCP na mediana e ultrapassa a meta em uma das cinco amostras. Em Trajetória EN o LCP subiu 660 ms frente à mediana histórica no perfil aproximado. A imagem final manteve o tipo e não há evidência suficiente para atribuir a diferença a uma alteração específica. As 12 navegações frias sem limites artificiais registraram medianas de LCP de 292, 220, 336 e 312 ms para Home, Trajetória, Serviços e Contato. O toque no menu após oito segundos registrou medianas máximas de evento de 216, 160, 168 e 168 ms no perfil limitado e 72, 56, 64 e 64 ms sem limites artificiais, na mesma ordem. O cenário exercita uma interação definida. [Navegações e entradas brutas](data/cdp-after.json) · [Agregados](data/performance-summary.json)

## CDP direto · corte curto

Medianas de LCP em ms, três navegações por célula registrada. O corte curto e o de oito segundos pertencem a rodadas independentes. Os arquivos verificam também tempo acumulado de tarefas, JS e transferência.

| Rota | 11.4 | 11.5 | 11.6 | 11.7 |
| --- | ---: | ---: | ---: | ---: |
| Home | 2.372 | 1.868 | 1.872 | 1.888 |
| Trajetória | — | 2.380 | 2.380 | 2.368 |
| Projetos | 2.856 | 2.772 | 2.896 | 3.020 |
| Hard Skills | — | 2.120 | 1.764 | 1.924 |
| Serviços | 3.172 | 3.176 | 3.168 | 3.280 |
| Contato | — | 2.416 | 2.432 | 3.004 |

Contato apresentou o maior aumento de mediana no corte curto, +572 ms ante a 11.6. O manifesto é idêntico, e o corte por evento e a variação observada pedem ler a diferença como resultado de execução. [11.4](../portfolio-11-4/data/targeted-performance-after.json) · [11.5](../portfolio-11-5/data/targeted-performance-after.json) · [11.6](../portfolio-11-6/data/targeted-performance-after.json) · [11.7](data/targeted-performance-after.json)

## Lighthouse · simulação e limitação direta

Houve uma execução por célula da matriz atual, com Lighthouse 13.8.0. A configuração 11.0 foi recuperada do LHR original e repetida a 412 × 823, DPR 1,75, com simulação de rede e CPU 4×. A referência original também tem uma execução por rota. Home, Trajetória e Serviços ficaram abaixo de 90 na configuração histórica. A diferença se concentra no bloqueio e no Speed Index, com LCP semelhante. O benchmark de CPU do LHR da Home variou de 1.221,5 na 11.0 a 1.648 na repetição. O mesmo major de navegador e a configuração recuperada permitem comparar a observação, com confiança limitada pelas rodadas únicas e pelas diferenças de ambiente. [11.0](../portfolio-11/evidences/lighthouse/) · [11.7](evidence/lighthouse/) · [Comparação estruturada](data/performance-history.json)

| Rota | Nota 11.0 → 11.7 | LCP em ms | TBT em ms | Speed Index em ms |
| --- | ---: | ---: | ---: | ---: |
| Home | 96 → 69 | 1.663 → 1.665 | 208 → 3.133 | 2.101 → 3.774 |
| Trajetória | 77 → 65 | 2.567 → 2.568 | 866 → 5.115 | 2.243 → 4.166 |
| Serviços | 86 → 64 | 2.191 → 2.190 | 499 → 5.665 | 1.679 → 5.433 |

Nos perfis de 390 × 844, as pontuações simuladas foram 63, 60 e 63 para Home, Trajetória e Serviços, com TBT de 5.213, 5.038 e 7.394 ms. As medianas simuladas da 11.3.1 eram 61, 61 e 63, com TBT de 6.277, 4.541 e 6.679 ms. Na execução pelo DevTools, as notas foram 66, 66 e 56, com TBT de 2.007, 1.510 e 2.251 ms e LCP de 2.678, 2.938 e 4.347 ms. FCP, Speed Index e CLS por execução estão preservados nos LHRs. Simulação e DevTools medem o custo sob mecanismos distintos. [11.3.1](../portfolio-11-3-1/data/lighthouse-after.json) · [Matriz de resultados](data/lighthouse-after.json)

## Bella Massa

Na observação separada, três execuções por preferência, o H1 já existia na primeira detecção em aproximadamente **0,48–0,50 s**. A cadeia de opacidade alcançou 0,95 apenas em **5,01–5,10 s** com movimento padrão e **4,94–5,18 s** com redução. O evento `bella-massa-ready` ocorreu entre **3,71 s e 3,96 s**. O overlay auxiliar estava presente nas seis execuções e deixou de ocultar no recorte entre aproximadamente **5,10–5,25 s** no padrão e **4,47–4,49 s** no modo reduzido. O polling de 100 ms pode atrasar a observação durante uma tarefa. A geometria de pintura e a remoção física do nó também podem ocorrer em momentos distintos. [Linha do tempo](data/bella-timeline.json) · [Overlay](../../../public/projects/padaria/portfolio-extras.js)

Nos seis ensaios, o croissant foi candidato precoce e o H1 terminou como maior pintura, entre **5,04 s e 5,26 s**. A redução de movimento antecipou o overlay mais consistentemente do que o H1. O título serve como conteúdo inicial no HTML, com visibilidade efetiva atrasada por estilos de entrada na cadeia. A 11.3.1 já registrava a substituição do croissant pelo H1 com o corte de oito segundos. Em uma futura exportação autorizada, manter H1 e ação primária visíveis no HTML pintado, mover a animação para a decoração e fazer a indisponibilidade transitória aparecer perto do recurso dependente. Revalidar o overlay, a redução de movimento, a janela ampliada e a navegação por teclado na nova exportação. [Diagnóstico 11.3.1](../portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md) · [Coleta 11.7](data/cdp-after.json)

## Composição, memória e entrega

O trace da primeira amostra de cada rota separa tempo de parede e tempo do mesmo evento em thread quando o navegador informa `tdur`. São máximos por nome entre os threads gravados. Eventos aninhados ou concorrentes podem se sobrepor, e os valores não são um total de CPU. O CDP aplicou CPU 4× na página e não controla a mesma escala em todas as threads. [Traces reproduzíveis](evidence/traces/) · [Classificação de eventos](data/performance-summary.json)

| Rota | Paint parede / thread | UpdateLayoutTree parede / thread | GPUTask parede / thread | RasterTask máx. parede |
| --- | ---: | ---: | ---: | ---: |
| Home | 75,6 / 18,9 ms | 133,2 / 34,5 ms | 349,2 / 22,0 ms | 2,0 ms |
| Trajetória | 25,1 / 6,2 ms | 66,9 / 16,9 ms | 255,7 / 12,0 ms | 0,9 ms |
| Serviços | 134,6 / 33,1 ms | 230,0 / 57,6 ms | 414,0 / 37,9 ms | 1,1 ms |

O descompasso entre duração de parede e atividade em thread aparece nos mesmos eventos. A captura `GPUTask` mede atividade instrumentada e tempo da thread, sem medir ocupação do chip ou isolar o driver. Os maiores `EvaluateScript` ficaram entre 71,4 e 72,9 ms de parede, 17,9–18,8 ms em thread. No recorte de oito segundos, a mediana do trabalho de JS atribuído aos quadros longos foi 579 ms na Home, 901 ms em Trajetória e 726 ms em Serviços. Foram registradas medianas de 8, 9 e 10 quadros longos respectivamente. Isso mede eventos acima do limiar da API. Uma distribuição contínua de FPS e a contribuição causal do compositor dependem de instrumentação e hardware adicionais. [Eventos, JS e layout](data/performance-summary.json)

Em uma inspeção separada com 1440 × 900, a Trajetória exibiu seis elementos com `filter: blur()` e nove animações em andamento com o movimento padrão. Desabilitar WebGL mantendo a preferência padrão preservou o H1 e os nove H2 sem erros de página. O contexto de controle confirmou WebGL indisponível e nessa execução o `canvas` já estava ausente na coleta. Com movimento reduzido, o mesmo conteúdo apareceu sem `canvas` e sem animações em andamento na amostra. O inventário de camadas do CDP headless ficou indisponível. O código também aplica `backdrop-filter` no cabeçalho ao rolar e nas sobreposições de projeto. Esses efeitos e as camadas concorrentes precisam de um trace com GPU visível e aparelho físico para atribuição de custo. [Inspeção gráfica](data/graphics.json) · [Fallback](evidence/screenshots/journey-webgl-disabled.png) · [Cabeçalho](../../../src/premium.css) · [Prévia](../../../src/project-case.css)

As amostras diretas tiveram medianas entre 10 e 27 requisições de rede contabilizadas pelo CDP e 209.360 a 1.314.998 bytes medidos por Resource Timing. Os dez limites JS/CSS passaram. A entrega gzip do Vite aferida pelo guardrail inclui 123.625 B JS e 33.208 B CSS na Home, e 146.633 B JS e 33.208 B CSS em Serviços. Os ensaios de 50 ciclos mostram crescimento transitório e queda após coleta forçada, com resíduos documentados. [Guardrails](data/budget-check-after.json) · [Inventário de bundles](data/bundles-after.json) · [Heap](data/heap-analysis.json)
