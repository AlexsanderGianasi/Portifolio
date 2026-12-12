# Auditoria 11.0 do portfólio Alex Gianasi

Executada em 12 de dezembro de 2026 sobre o estado local de `P:\Portifolio`. O Git estava em `3a81272`, com o trabalho de Contato, Serviços e outras alterações já presentes antes da auditoria. A fotografia de trabalho inclui arquivos untracked para distinguir essa base de uma checkout limpa.

## Leitura

| Documento | Uso |
|---|---|
| [01 · Resumo executivo](01-RESUMO-EXECUTIVO.md) | Resultado, riscos imediatos e notas principais |
| [02 · Inventário](02-INVENTARIO-DA-APLICACAO.md) | Rotas, dados, componentes e integrações |
| [03 · Relatório completo](03-RELATORIO-COMPLETO.md) | Resultado por fluxo e cobertura |
| [04 · UI e UX](04-UI-UX.md) | Hierarquia, consistência e descoberta |
| [05 · Desktop](05-RESPONSIVIDADE-DESKTOP.md) | Dobras, notebooks, desktop e ultrawide |
| [06 · Mobile](06-RESPONSIVIDADE-MOBILE.md) | Resoluções, toque, formulários e nota |
| [07 · Tablet](07-RESPONSIVIDADE-TABLET.md) | Larguras intermediárias e paisagem |
| [08 · Movimento](08-ANIMACOES-E-MOVIMENTO.md) | Trajetória, cards, transições e movimento reduzido |
| [09 · Navegação](09-NAVEGACAO.md) | Menus, histórico, links e páginas de erro |
| [10 · Performance](10-PERFORMANCE.md) | Laboratório, cache, Lighthouse e assets |
| [11 · Acessibilidade](11-ACESSIBILIDADE.md) | axe, WCAG, foco e reflow |
| [12 · Arquitetura](12-ARQUITETURA-E-CODIGO.md) | Fluxo de build, dependências e importação |
| [13 · Segurança e privacidade](13-SEGURANCA-E-PRIVACIDADE.md) | Inspeção defensiva e limites do ambiente |
| [14 · SEO](14-SEO.md) | Metadados, sitemap, 404 e configuração de release |
| [15 · Temas e idiomas](15-TEMAS-E-INTERNACIONALIZACAO.md) | Preferências, contexto e tradução |
| [16 · Comercial](16-AVALIACAO-COMERCIAL.md) | Jornada de contratação |
| [17 · Recrutamento](17-AVALIACAO-RECRUTADOR.md) | Leitura em 15 s, 60 s e aprofundada |
| [18 · Backlog](18-BACKLOG-DE-PROBLEMAS.md) | Problemas deduplicados, reprodução e evidências |
| [19 · Plano de correções](19-PLANO-DE-CORRECOES.md) | Ordem, dependências e critérios de aceitação |
| [20 · Prontidão](20-PRONTIDAO-PARA-PRODUCAO.md) | Notas ponderadas e 20 respostas do briefing |

## Evidências e dados

As [capturas](evidences/screenshots/) incluem a viewport e a página inteira em desktop para cada caminho aberto. O [índice por rota](data/screenshot-index.json) aponta para os pares. Também há PNGs mobile, modais e estados de falha. O [índice de gravação](data/recording-index.json) identifica o vídeo. Os [relatórios originais de Lighthouse](evidences/lighthouse/) são JSON. A [matriz](data/responsive-matrix.csv), o [inventário HTML](data/routes.json), o [axe](data/axe.json), o [Playwright](data/playwright.json), as [reproduções](data/reproductions.json) e o [backlog estruturado](data/issues.json) permitem conferir cada análise.

A matriz carrega o build em Edge com tema escuro e movimento reduzido. As verificações direcionadas usam também tema claro, movimento normal, outros motores e emulação. Cenários de falha do runner são mantidos como diagnóstico inicial. As reproduções direcionadas determinam se o registro representa um defeito do produto. Os scripts em [scripts](scripts/) usam o servidor em `127.0.0.1:4597`. Os testes existentes gerenciam uma segunda instância na porta 4587. O axe e o Lighthouse foram instalados em diretório temporário do Windows, fora das dependências do projeto.

Os [hashes iniciais](data/git-before.json) e [finais](data/git-after.json) registram arquivos versionados e untracked fora desta pasta. O estado da importação foi consultado com o comando existente. O build reconstituiu os artefatos ignorados `dist/` e `.prerender/`. Os originais em `uploads/` serviram como fonte somente leitura. A publicação, o commit, o push e o envio real dos formulários ficaram fora da execução.
