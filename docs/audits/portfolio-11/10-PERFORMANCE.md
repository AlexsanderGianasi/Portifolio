# Performance e orçamento de carregamento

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

Os relatórios completos incluem FCP, TBT, CLS, classificação do gargalo e breakdown da thread principal. FCP Lighthouse ficou entre aproximadamente 0,91 e 1,09 s. O maior CLS observado pelo CDP foi 0,0164. O perfil 4× usou 1,6 Mbit/s e 150 ms de latência simulados. Com cache quente, o LCP das nove rotas variou de 520 a 1248 ms. O perfil 6× usou 0,7 Mbit/s e 250 ms, com LCP frio de 3,89 s na Home, 4,23 s na Trajetória, 3,49 s em Serviços e 4,73 s em Contato. Duas medições desktop não emitiram LCP na janela de observação. INP de campo não foi medido. Event Timing de navegação passiva não substitui amostra de interação. [Dados CDP](data/performance.json) · [Lighthouse](evidences/lighthouse/) · [Web Vitals](https://web.dev/articles/vitals)

## Assets e consumo

| Item | Tamanho observado | Diagnóstico |
|---|---:|---|
| Saída completa | 33,84 MB em 211 arquivos | 26,16 MB em PNG somados. É tamanho publicado em disco, distinto do transferido numa visita. |
| ai-original.png | 2,02 MB | Original editorial distribuído em public. As páginas usam variantes WebP da arte. |
| Padaria | PNGs individuais acima de 1,3 MB | Demo recebeu aproximadamente 4,50 MB de imagens em visita móvel fria de ambos os ensaios. 12 imagens renderizadas sem dimensões HTML explícitas. Ocupação CSS precisa ser conferida antes de atribuir CLS. |
| Duas imagens Bella Massa | 1,51 MB e 1,47 MB cada | Duplicatas byte a byte entre a exportação e a galeria de casos. Mantenha origem intacta e avalie derivados/outra saída autorizada. |
| JS de entrada e JSX runtime | 300,9 kB + 228,4 kB brutos | Aproximadamente 159,6 kB de JS codificado para páginas principais nas amostras frias, sem o chunk de raios. |
| CSS principal | 178,2 kB bruto | Compartilha estilos de várias famílias entre as rotas. |
| WOFF2 | 416,6 kB no build | Contém subconjuntos Unicode. O visitante carrega só parte. |

A primeira coleta de memória comparou hidratação inicial e nove ciclos de abertura/fechamento, com GC solicitado. O heap mudou de 2,09 MB para 4,46 MB e o número de documentos caiu de 4 para 2. O aumento deve ser separado de aquecimento inicial e assets primeiro usados em modal. Nenhuma conclusão de vazamento foi atribuída à série. O trace mostra uma abertura e fechamento. CPU/GPU física, frame pacing e telemetria de usuários não foram medidos. [Assets](data/assets.json) · [Memória](data/memory.json) · [Trace](evidences/traces/project-open-close.zip)
