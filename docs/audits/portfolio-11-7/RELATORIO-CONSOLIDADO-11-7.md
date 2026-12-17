# Portfólio 11.7 · Auditoria final de qualidade

**READY WITH MINOR IMPROVEMENTS · 8,31/10.** A avaliação mantém os pesos da 11.0, cuja nota foi **7,74/10** e cujo veredito foi **READY WITH MAJOR IMPROVEMENTS**. O único caminho recomendado é **A — 11.7.1 Final Corrections**. [Pontuação](19-COMPARACAO-11-0-VS-11-7.md) · [Veredito](23-VEREDITO-FINAL.md)

## Candidato e cobertura

Foi auditada a árvore local em `54d50bb3666d0f962c85759697a8a41cf238cb21`, com as alterações de preparação 11.6. Em uma instalação congelada separada, Node.js 24.13.1 e pnpm 12.23.0 reconstruíram os 256 arquivos e 37.039.311 bytes do release. O SHA-256 agregado `cb87936587ca3f757dea01ed7a9812105e532815c4af02eea9640e2b4b8dc855` coincide com o manifesto anterior. O `dist` final passou pela comparação arquivo por arquivo com o release isolado. O fingerprint de 30.983 arquivos recebidos também coincide com o da 11.6. A revisão examinou o release com EmailJS desabilitado, usou interceptação no perfil de teste e simulou um staging com prefixo diferente. [Manifesto](data/build-validation.json) · [Integridade](data/integrity-validation.json) · [Build final](data/final-release-build.txt) · [Originais](data/uploads-after.json) · [Procedimento](03-RELATORIO-COMPLETO.md)

| Dimensão | Evolução e resultado |
| --- | --- |
| Testes | Lint, typecheck e build passaram. A suíte atual passou 9 unitários, 4 testes de importação, 89 no Edge, 108 em Chromium/Firefox/WebKit e 10 limites estáticos. A 11.3.1 registrava 2 unitários, 4 de importação, 79 no Edge e 33 cross-browser. O aumento de cenários e a diferença de ambiente devem acompanhar a comparação. |
| Responsividade | Em 2.494 observações, a escala padrão manteve o documento dentro da largura e o mascote fora dos centros de ação amostrados. A matriz cobre desktop, retrato, paisagem, tablet e arredores de breakpoints. O ensaio de texto ampliado revelou rolagem lateral em Projetos e Habilidades e sobreposição no cabeçalho. |
| Acessibilidade | Navegação por teclado, skip links, subtítulos, foco e retorno de diálogos passaram nos cenários registrados. O axe examinou 54 contextos sem violações automáticas, com 54 itens incompletos para revisão. O contraste foi amostrado em oito pares, com mínimo de 7,44:1. O ensaio de 200% limita a conclusão de conformidade. |
| Animações e estabilidade | Foram exercitados toque, movimento reduzido, redimensionamento, flip, travessias dos capítulos e ciclos de abertura e fechamento. Os ensaios de 50 ciclos registraram crescimento transitório de heap, queda após coleta e retenção residual no recorte medido. |
| Performance | Bella Massa teve LCP mediano de 5,15 s, com o título como candidato final nas cinco execuções diretas. Na configuração Lighthouse da 11.0, as três rotas amostradas ficaram entre 64 e 69, frente a 77–96 na referência, com maior bloqueio e apenas uma execução por rota. A meta ≥90 segue aberta, assim como AUD-PERF-001. |
| Arquitetura, operação e SEO | O Vite estático e as demos independentes continuam reproduzíveis. O release local tem manifesto, rotas localizadas, sitemap e política Report-Only verificados. O domínio público consultado retornou 404 para sitemap. A importação sintética protege contra registros inválidos e revelou diagnóstico genérico para entrada nula. |
| Comercial | 22 jornadas PT/EN das 11 ofertas e três modelos de plano foram inspecionados. A intenção passa de Serviços ao Contato, mantendo o contexto de idioma. O modo desabilitado informa tarde a alternativa de contato. |
| Recrutamento | O Cargo, o currículo e os casos aparecem com caminhos de exploração claros nos ensaios de 5, 15 e 60 segundos. As evidências de autoria e algumas afirmações do PDF precisam de confirmação do proprietário. |

[Suítes](data/tests.json) · [Geometria](data/responsive.json) · [Acessibilidade](12-ACESSIBILIDADE.md) · [Animações](08-ANIMACOES.md) · [Performance](11-PERFORMANCE.md) · [Arquitetura](13-QUALIDADE-TECNICA.md) · [Comercial](16-AVALIACAO-COMERCIAL.md) · [Recrutamento](17-AVALIACAO-RECRUTAMENTO.md)

## Defeitos e bloqueadores

| Registro | Prioridade | Relevância |
| --- | --- | --- |
| AUD-A11Y-004 | P2 | Em oito reproduções, Projetos permitiu cerca de 257–264 px de rolagem lateral. Habilidades permitiu 130 px em PT e 54 px em EN. O ensaio aumentou a fonte raiz a 200% e precisa de confirmação nativa. |
| AUD-UX-002 | P2 | Com o transporte desabilitado, o visitante pode concluir a digitação antes de descobrir a indisponibilidade. O rascunho permanece e há um link de e-mail. |
| AUD-IMP-001 | P3 | Uma entrada nula no registro sintético falha com segurança e produz diagnóstico genérico. |
| AUD-PERF-001 | P1 histórico | O LCP tardio da Bella Massa e o tempo de bloqueio das rotas prioritárias continuam demandando diagnóstico e decisões de escopo. |

Safari e Android físicos, tecnologia assistiva, entrega real do EmailJS, controles e URLs no host autorizado, prévias sociais e confirmações do proprietário seguem pendentes. O histórico mantém separadas as verificações locais e as dependências externas, inclusive para navegação, privacidade e SEO. [Backlog](20-BACKLOG-FINAL.md) · [Histórico](18-REGRESSAO-HISTORICA.md) · [Bloqueadores](21-BLOQUEADORES-DE-PUBLICACAO.md) · [Pendências](22-PENDENCIAS-EXTERNAS.md)

## Pontuação e decisão

Produto **8,35** × 35%, Técnica **8,16** × 40%, Dispositivos e aparência **8,50** × 15%, Audiências **8,50** × 10%. O ganho ponderado de **0,57** se apoia principalmente em responsividade padrão, cobertura, maturidade operacional local e caminhos mais claros para clientes e recrutadores. Texto ampliado, custos de runtime e validações externas limitam a nota. [Detalhamento](19-COMPARACAO-11-0-VS-11-7.md) · [Rubrica e descontos](data/scores.json)

**A — 11.7.1 Final Corrections.** Priorizar o reflow de texto e a orientação antes do preenchimento. Usar os perfis de runtime e a linha do tempo da Bella Massa para decidir o escopo do ajuste de performance. A etapa recomendada aguarda autorização. [Veredito](23-VEREDITO-FINAL.md) · [Índice da auditoria](00-LEIA-ME.md)
