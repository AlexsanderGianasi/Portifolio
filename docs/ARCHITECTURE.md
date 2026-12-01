# Arquitetura

O workspace usa React, TypeScript estrito e Vite, com HTML pré-renderizado em `dist/`. O Vite compila as entradas e `scripts/render.mjs` insere o HTML gerado em `src/prerender.tsx`. O navegador hidrata a árvore React para ativar as interações. CSS e fontes locais compartilham os mesmos assets.

O portfólio tem Home, Sobre, Projetos, Serviços e Contato em português e inglês. A lista em `src/site-metadata.ts` gera os arquivos de cada rota e os links de idioma. Bella Massa e OdontoFlow são entradas independentes do mesmo build. HS Imãs continua no site público existente. O formulário principal usa o EmailJS existente.

Os links de páginas profundas usam uma base relativa ao diretório do build. Com `SITE_URL`, o build acrescenta canônicas, versões alternativas e sitemap. Configure a hospedagem para servir `404.html` com status 404 em endereços desconhecidos. O site usa Vite e pnpm sem servidor de aplicações.
