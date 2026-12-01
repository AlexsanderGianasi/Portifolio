# Testes

Use `pnpm install --frozen-lockfile`, `pnpm lint` e `pnpm build`. O build já verifica TypeScript. Instale o navegador com `pnpm exec playwright install chromium` e rode `pnpm test:e2e`. Para usar o Edge instalado no Windows, defina `PLAYWRIGHT_CHANNEL=msedge`. A suíte abre o build em uma porta própria.

Teste de 320 a 1920 px e nos dois temas. A suíte cobre destaques, filtros e catálogo, abertura de demonstração, tema, idioma, navegação mobile, formulário, FAQ e 404. Os testes interceptam o EmailJS para evitar envios reais.

Meça Lighthouse e métricas de campo na fase de produção. As notas do briefing são metas, e os resultados dependem da hospedagem e das condições de medição.
