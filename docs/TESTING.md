# Testes

Use Node.js 24, pnpm e o Chromium do Playwright. Os testes de navegador iniciam o preview na porta 4587 e usam o conteúdo já gerado em `dist/`.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
PORTFOLIO_BUILD=test pnpm build
pnpm test:unit
pnpm test:projects
pnpm test:e2e
```

- `test:unit` verifica normalização, restauração dos filtros e contratos de rotas e catálogos.
- `test:projects` usa pastas temporárias para detectar incompletude, colisões, dados sensíveis e a fronteira rascunho/publicação.
- `test:e2e` verifica as rotas, teclado, toque, responsividade, acessibilidade funcional, idiomas, temas, demos e carregamento seletivo. A suíte intercepta o EmailJS. Em PowerShell, defina `$env:PORTFOLIO_BUILD = 'test'` antes de executar `pnpm build`.

Para o Edge instalado no Windows, defina `PLAYWRIGHT_CHANNEL=msedge`. Limpe essa variável antes da matriz abaixo.

```sh
pnpm exec playwright install chromium firefox webkit
pnpm test:e2e tests/responsive-stability.spec.mjs tests/stability-menu.spec.mjs --browser=all --workers=2 --retries=0
```

Se uma rota falhar em preview, refaça o build e compare o HTML servido com o caminho esperado em `site-metadata.ts`. Se a porta estiver ocupada, identifique a instância local no 4587 e libere a porta. Abra o trace de uma falha com `pnpm exec playwright show-trace <caminho-do-trace.zip>`. Para reproduzir o caso isolado, use `pnpm test:e2e <arquivo> --grep "<nome>"`.

Os orçamentos e as metas de laboratório ficam na [auditoria 11.3](audits/portfolio-11-3/data/performance-budgets.json). O verificador lê o build estático. As séries, scripts e dependências de auditoria do runtime ficam em [11.3.1](audits/portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md). As comparações visuais da 11.4 usam Edge e Pillow. O medidor direcionado usa CDP e Playwright. [Auditoria técnica](audits/portfolio-11-4/RELATORIO-CONSOLIDADO-11-4.md)
