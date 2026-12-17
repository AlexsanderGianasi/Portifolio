# Método e cobertura

Comparei as reproduções originais com o código e as decisões documentadas de 11.1 a 11.6. Usei os pesos de 11.0 e uma leitura complementar Impeccable. Preferências de acabamento, alertas de ferramenta, falhas reproduzíveis e pendências de ambiente têm evidências próprias. [Metodologia 11.0](../portfolio-11/20-PRONTIDAO-PARA-PRODUCAO.md) · [Histórico](18-REGRESSAO-HISTORICA.md)

As execuções usam Windows 11, Xeon E5-2620 v3, GTX 960 e browsers headless. O candidato limpo foi separado do build com IDs sintéticos usados pelo Playwright. Os pedidos de contato ficaram interceptados ou bloqueados. Consultas ao ambiente público se limitaram a status HTTP de URLs e perfis. [Ambiente](data/host.txt) · [Navegadores](data/browser-versions.json)

| Método | Cobertura e critério |
| --- | --- |
| Geometria | 39 combinações de largura/altura por idioma e tema nas oito famílias de páginas. Varredura adicional de 320 a 1440 a cada 32 px e a 1 px dos breakpoints encontrados no CSS. |
| Comportamento | Suítes originais, ensaios de navegação e contexto, toque, modal, prévia e falhas simuladas. A inspeção de hit testing usa centros de controles na região visível. |
| Acessibilidade | axe em páginas e estados selecionados, verificação de foco nas suítes e ensaio sintético de aumento de texto. A referência é WCAG 2.2 AA. |
| Runtime | CDP longo com candidatos a LCP, fases, traces e recursos. Perfil curto e Lighthouse registrados à parte. Stress e heap usam ciclos, amostras de ociosidade e GC de diagnóstico. |
| Artefato | Instalação congelada, builds staging/release, comparação de SHA-256, análise de HTML puro, simulação HTTP, links públicos e fingerprints dos originais. |
| Avaliação profissional | Revisões simuladas por tempo e por rota, verificação das opções de orçamento e inspeção das fontes de autoria disponíveis. |

Os scripts ficam no diretório da auditoria. Os relatórios usam saídas estruturadas, capturas e traces. Dispositivos físicos, tecnologias assistivas reais, INP de campo e entrega real continuam no aceite externo. [Matriz](data/responsive.json) · [Condições de performance](11-PERFORMANCE.md) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
