# Implementação da experiência premium

Registro histórico da implementação visual. As entradas ativas, a operação de desenvolvimento e os resultados atuais estão na [arquitetura](ARCHITECTURE.md) e na [auditoria 11.4](audits/portfolio-11-4/RELATORIO-CONSOLIDADO-11-4.md).

A referência é uma página completa. A Home mantém sua ordem visual e acrescenta a faixa de tecnologias, as ações para abrir o catálogo e os estados acessíveis dos filtros. A página usa dois recortes originais, duas fontes locais, temas claro e escuro e a marca A em SVG. As capturas dos projetos foram feitas a partir das páginas reais.

## Alterações no projeto

| Área | Arquivos principais |
| --- | --- |
| Layout e conteúdo da Home | `src/App.tsx`, `src/home-content.ts`, `src/home-sections.tsx`, `src/premium.css` |
| Tokens, tema e movimento | `src/design-tokens.css`, `src/theme.ts`, `src/motion.ts`, `src/main.tsx` |
| Projetos, serviços, planos e campanhas | `src/portfolio-projects.ts`, `src/commercial.ts`, `src/campaigns.tsx` |
| Mapa de rotas e build estático | `src/site-metadata.ts`, `src/prerender.tsx`, `scripts/render.mjs`, `vite.config.ts` e HTML de entrada |
| Imagens, perfil e marca | `public/images/profile/`, `public/images/projects/`, `public/icons/technologies/`, `public/brand/`, `src/profile.ts` |
| Testes | `playwright.config.mjs`, `tests/portfolio.spec.mjs`, `package.json`, `pnpm-lock.yaml` |

## Conteúdo e diferenças da referência

- Os destaques atuais são HS Imãs, OdontoFlow e Bella Massa. O ProspectHub aguarda uma capa real e um destino público.
- A fotografia principal preserva a pose original. O notebook da referência requer um asset separado.
- As tags das tecnologias em aprofundamento aparecem nos cards de habilidades. O filtro Full Stack tem um estado vazio enquanto nenhum destaque usar essa categoria.
- O catálogo de serviços tem a estrutura para campanhas datadas. A lista está vazia até que uma oferta real seja cadastrada.
- Use as tecnologias realmente empregadas em cada projeto. O portfólio usa React, TypeScript e Vite.

## Execução

Use `pnpm install --frozen-lockfile` e `pnpm dev`. Para inspecionar o build, rode `pnpm build` e `pnpm preview`. Defina `SITE_URL` com a URL pública antes da publicação para gerar o sitemap e as URLs canônicas.

## Validação local

- ESLint, TypeScript, build e quatro testes Playwright passaram.
- A Home e as rotas principais foram testadas entre 320 e 1920 px. Foram capturadas versões desktop, móvel e de tema escuro. O Axe não encontrou violações nas cinco páginas auditadas em ambos os temas.
- O Lighthouse em simulação móvel registrou 92 em desempenho e 100 em acessibilidade, boas práticas e SEO. O LCP foi de 2,80 s, o CLS foi de 0,0003 e o TBT foi de 236,5 ms. A medição é de laboratório. O INP de campo ainda depende de uso real.
- HS Imãs, GitHub e Instagram responderam na checagem automatizada. O LinkedIn bloqueou a verificação automatizada. O teste do formulário interceptou o EmailJS e verificou o retorno de erro.
