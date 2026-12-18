# Portfólio de Alexsander Gianasi

## 1. Visão geral

Portfólio bilíngue de desenvolvimento web e automação para clientes e recrutadores.
Apresenta competências, trajetória profissional, estudos de caso e demonstrações.
O catálogo comercial orienta a escolha de serviços, planos e pedidos de orçamento.
Use dados profissionais e comerciais verificáveis. Identifique demonstrações e simulações.

## 2. Estado atual

- **11.7.1** é a última versão de produto identificada. Correções locais concluídas.
- Estão disponíveis Home, Sobre, Trajetória, Projetos, Hard e Soft Skills, Serviços, Contato e duas demos locais.
- **Validação 11.8: LOCALLY READY — EXTERNAL VALIDATION PENDING.** O candidato usa release com EmailJS desabilitado e canais diretos ativos.
- Em 17/12/2026, o domínio público servia uma versão diferente. Trajetória e Habilidades PT/EN e `sitemap.xml` retornaram 404.
- O candidato passou em 13 cenários Edge, dois de toque em WebKit emulado, três de envio interceptado e dez orçamentos estáticos.
  O axe encontrou zero violações em seis contextos, com contraste sobre efeitos para revisão manual.
  A hospedagem do candidato, os aparelhos físicos, as tecnologias assistivas e a entrega real aguardam aceite.
- Referência local da 11.7.1: build reproduzível com 255 arquivos, 50 URLs no sitemap e dez orçamentos estáticos.
- Passaram 95 cenários Edge. A matriz cobre 126 execuções em Chromium, Firefox e WebKit.
  Um lote do guia comercial em Firefox atingiu o timeout na última rodada concorrente e passou isoladamente.
- A correção de reflow passou em 1.152 combinações em quatro navegadores e 20 cenários de zoom nativo do Chromium.
  Esses resultados correspondem a testes locais. Use a lista de pendências para planejar o aceite externo.

## 3. Stack tecnológica

- Node.js 24 e pnpm 12.23.0 na raiz, com o lockfile congelado.
- React 19, TypeScript 6, Vite 8 e HTML estático com hidratação e carregamento por rota.
- CSS próprio com tokens, Web Animations API e WebGL nas cenas da Trajetória.
- Fontes Inter e Plus Jakarta Sans locais. Ícones Lucide.
- ESLint, TypeScript, testes nativos do Node e Playwright. EmailJS é o transporte opcional.

## 4. Arquitetura

### Entradas, rotas e publicação

- Os HTML da raiz e a entrada da OdontoFlow alimentam o Vite. O preview implementa aliases e 404 localizados.
- `src/site-metadata.ts` define rotas, aliases, alternates PT/EN e expansão de páginas por slug.
- `src/main.tsx` resolve a tela, recupera âncoras legadas e hidrata o HTML. `src/route-screens.ts` escolhe os chunks por rota.
- `src/App.tsx` e `src/site-shell.tsx` compõem conteúdo e navegação. `src/prerender.tsx` reutiliza a mesma árvore React.
- `scripts/render.mjs` usa o manifesto do Vite para gerar HTML, preloads, base relativa, 404, metadados e sitemap em `dist/`.
- Home em `/` e `/en.html`. As demais contrapartes em inglês ficam em `/en/`.
- Projetos em `/projetos/`, `/projetos/<slug>/` e `/projetos/<slug>/tecnica/`.
  Em inglês, use `/en/projects/<slug>/` e `/en/projects/<slug>/technical/`.
- Serviços, Trajetória, Habilidades e Contato têm rotas diretas. Confirme os caminhos no catálogo de rotas.
- `projects/odontoflow/` é a entrada própria da demo. Dados da clínica e simulação ficam em `clinic.ts`.
- A demo Bella Massa usa a saída revisada em `public/projects/padaria/`.
  `projects/padaria/` contém a implementação histórica e o manifesto ativo dos WebP.
  `scripts/prepare-bakery.mjs` adapta a cópia de publicação e confere os derivados pelo hash.

### Conteúdo e estado

- `src/profile.ts` e `src/content.ts` organizam dados, links e textos compartilhados. Os textos específicos ficam nos módulos das telas.
- `src/portfolio-projects.ts` concentra projetos publicados, mídias, links, slug e destaques. Rascunhos ficam em `src/project-drafts.ts`.
- `src/commercial.ts` e `src/service-details.ts` definem catálogo, BRL, planos e conteúdo comercial.
- A URL e o idioma do HTML determinam a árvore inicial. A troca de idioma preserva perspectiva de projeto, Hard/Soft, intenção e assunto de orçamento.
- `src/theme.ts` aplica a preferência antes da hidratação. O sistema é o padrão e claro/escuro podem ser persistidos em localStorage.
- `src/contact-intent.ts` interpreta a intenção e o assunto. `src/contact-page.tsx` preserva rascunhos por intenção na sessão da página.
- `src/interactive.tsx` compartilha envio e feedback entre Contato e Serviços. `src/email-delivery.ts` carrega no envio habilitado.
- `scripts/site-environment.ts` resolve os perfis `local`, `test`, `staging` e `release`.

### Importação de projetos

1. No início da sessão, consulte `pnpm projects:status`. Examine pendências quando a tarefa incluir importação ou atualização.
2. Mantenha `uploads/` privado e somente leitura. Aguarde uma cópia estável, faça o scan e guarde o fingerprint inicial.
   Leia documentação e código relevantes para distinguir recursos reais, planejados, simulados e não confirmados.
3. Instalação, execução, build ou migração da origem recebida exigem autorização específica.
   O guia de `uploads/AGENTS.md` é histórico. O procedimento e as autorizações deste arquivo prevalecem.
4. Atualize pelo slug estável. Prepare as perspectivas comercial e técnica PT/EN em `src/project-drafts.ts`, com `published: false`.
   Defina público, problema, solução, funcionalidades, arquitetura, tecnologias, limitações e provas conforme a evidência disponível.
5. Use links HTTPS confirmados e imagens autorizadas, sanitizadas, com dimensões e alt bilíngue.
   Para uma demo local, integre somente a saída revisada e preserve o projeto de origem.
6. Compare o fingerprint com novo scan. Se houve mudança, volte a examinar o conteúdo afetado.
   Registre evidências e decisão em `docs/project-imports/<slug>.md` e use `projects:record`.
   Esses relatórios e `docs/project-imports.json` são operacionais, privados e ignorados pelo Git.
7. Após autorização e revisão de privacidade, conteúdo e publicação, mova a entrada para `src/portfolio-projects.ts` com `published: true`.
   Para retirar da publicação, volte ao rascunho com o mesmo slug. Preserve destaques, links e decisões editoriais.
8. Valide catálogo e build. Teste as duas perspectivas, o acesso direto, teclado, temas, traduções e abertura da demo.

O scanner ignora dependências, saídas geradas, temporários e links simbólicos. Use o resultado para detectar origem nova, atualizada,
incompleta, ausente ou com colisão. Uma origem ausente mantém o registro. O watcher apenas observa enquanto estiver aberto.
O registro não admite entradas parciais. Diagnósticos estruturais indicam índice, campo, tipo e como revalidar.

## 5. Funcionalidades protegidas

- **Home.** Três destaques editoriais, links profissionais e currículo. Preserve os destinos e os textos aprovados.
- **Projetos.** Busca sem diferenciar acentos, filtros, ordenação, retomada da posição, cards flip e janelas de expansão.
  As perspectivas comercial e técnica têm rotas estáticas compatíveis com acesso direto e histórico.
- **Trajetória.** Navegação por gesto, teclado, índice, fragmento e histórico. Preserve as passagens de cerca de dois segundos,
  o modo leitura, a continuação após resize e a alternativa CSS à iluminação WebGL.
- **Hard e Soft Skills.** Preserve navegação entre perspectivas, recortes técnicos/profissionais e reflow das grades e controles.
- **Serviços.** Preserve preços, forma de cobrança, cards detalhados, planos, FAQ e transporte de intenção e assunto até Contato.
- **Contato.** Em modo desabilitado, informe antes dos campos, ofereça WhatsApp e e-mail, mantenha o rascunho e o contexto.
  Em modo habilitado, preserve validação, aviso de privacidade, tratamento de erro/timeout e bloqueio de envios duplicados.
- **Demos.** Mantenha runtimes independentes e fluxos simulados. Em Bella Massa, H1 e CTAs aparecem desde o HTML,
  com indicador que não bloqueia interação. Preserve o layout e os WebP da saída revisada.
- **Geral.** Mantenha idiomas, temas, responsividade, links públicos estáveis, foco de diálogos e fallback sem hidratação quando aplicável.

## 6. Identidade visual

- A identidade aprovada usa fundos claro e escuro, acentos violetas, brilho localizado e superfícies Liquid Glass.
  Preserve personagens, retratos e paleta editorial das demos. Redesign e mudanças de marca exigem autorização.
- Use `src/design-tokens.css` e a cascata existente de estilos comuns e por superfície. Evite repetir valores de cor, foco e espaçamento.
- Preserve parallax, scroll reveal, LogoLoop, mascote, flip de cards e expansões em `src/motion.ts`, `src/window-motion.ts` e nas folhas de cada tela.
  Vincule observadores e RAF ao ciclo de vida, visibilidade e preferência de movimento.
- Respeite `prefers-reduced-motion`, foco visível, teclado, toque, ordem semântica e layouts fluidos.
  Verifique raiz a 200% e reflow a 320 CSS px separadamente em mudanças pertinentes.
- Projetos usa largura de grade e reorganiza filtros por tamanho disponível. Habilidades permite quebra de rótulos e conteúdo.
  Cabeçalho e ações podem mudar de linha mantendo acesso. Preserve a área utilizável da busca e ordenação.

## 7. Comandos essenciais

| Uso | Comando |
| --- | --- |
| Instalar e desenvolver | `pnpm install --frozen-lockfile` e `pnpm dev` |
| Lint e tipos | `pnpm lint` e `pnpm typecheck` |
| Gerar e abrir saída | `pnpm build` e `pnpm preview` |
| Unitários e integração de importação | `pnpm test:unit` e `pnpm test:projects` |
| Instalar navegadores | `pnpm exec playwright install chromium firefox webkit` |
| E2E padrão | Gere o build com `PORTFOLIO_BUILD=test` e rode `pnpm test:e2e --workers=2` |
| Edge instalado | Use `PLAYWRIGHT_CHANNEL=msedge` para o E2E padrão |
| Matriz Chromium/Firefox/WebKit | `pnpm test:e2e --config scripts/playwright-cross.config.mjs --workers=2` |
| Detecção local | `pnpm projects:status`, `pnpm projects:scan --json`, `pnpm projects:watch` |
| Revisar e validar | `pnpm projects:review` e `pnpm projects:validate` |
| Registrar | `pnpm projects:record "<pasta>" <slug> <fingerprint> <pending-review|ready|blocked> docs/project-imports/<slug>.md` |
| Orçamentos estáticos após build | `node scripts/check-budgets.mjs` |

Configure as variáveis no ambiente do processo. `test` usa IDs de fixture e as suítes interceptam o transporte.
Para ensaiar o release desabilitado, gere-o com `PORTFOLIO_CONTACT=off` e use a mesma variável com `--grep @disabled-contact`.
Em falhas, conserve o trace útil fora da documentação permanente.
Prefira repetir um caso isolado para distinguir falha funcional de timeout sob concorrência.

## 8. Decisões técnicas importantes

- Preserve o build estático e as demos independentes. Endereços, slugs e HTML funcional antes da hidratação permitem links profundos e indexação.
- `local`, `test` e `staging` usam noindex. `staging` exige `SITE_URL` HTTPS com o prefixo de montagem e mantém envio desabilitado.
  `release` exige a URL HTTPS definitiva e `PORTFOLIO_CONTACT=off` ou o trio público `VITE_EMAILJS_SERVICE_ID`,
  `VITE_EMAILJS_TEMPLATE_ID` e `VITE_EMAILJS_PUBLIC_KEY`. Evite credenciais privadas nos artefatos.
- Publique somente `dist/`; preserve o acesso direto e as regras de aliases com query, barras e `index.html`.
  Sirva `/404.html` ou `/en/404.html` com status 404, prevalência de arquivos reais e base de assets adequada à montagem.
- No host, mantenha HTTP→HTTPS, MIME correto, compressão e revalidação do HTML, sitemap, erros e URLs estáveis.
  Reserve cache longo para assets com hash. Examine CSP em Report-Only com hashes do release.
  Preserve o enquadramento restrito do portfólio e o enquadramento na mesma origem para prévias autorizadas das demos.
- Para rollback, guarde o artefato completo aprovado, o SHA do Git, o manifesto e a configuração do host.
  Restaure a versão inteira de forma atômica e confira Home PT/EN, Contato, PDFs, demos, assets, sitemap e 404.
- O layout usa CSS para reflow, evitando mascarar overflow no documento. Demos e iframes mantêm a revisão de privacidade e os fallbacks existentes.
- Os dez orçamentos contam bytes gzip de JS/CSS referenciados no HTML. LCP/CLS/TBT de laboratório e INP de campo exigem métodos próprios.
- Deploy, commit e push exigem autorização do proprietário. Alterações de preços, currículo e dados profissionais também.

## 9. Pendências atuais

| Identificador ou tema | Prioridade e impacto | Condição de resolução |
| --- | --- | --- |
| AUD-PERF-001 | P1 histórico, risco residual aberto. Na 11.8, Bella Massa teve LCP CDP mediano de 1,76 s com o H1 final e TBT Lighthouse simulado mediano de 5,02 s. Projetos teve LCP CDP mediano de 2,86 s | Validar em CPU/GPU distintas e coletar INP de campo. A consulta pública de dados de campo ficou limitada por HTTP 429 |
| Dispositivos e tecnologia assistiva | Alta para aceite. Emulação cobre motores locais | Exercitar Safari em iPhone/iPad, Chrome em Android, zoom, teclado, toque, orientação, safe areas e VoiceOver/TalkBack |
| AUD-NAV-002 / AUD-SEO-001 | Alta para aceite do host. A versão pública apresentou rotas e sitemap ausentes, `/en/` com 403, fallback 404 genérico nos dois idiomas e Home sem canonical | Identificar o ambiente autorizado para o candidato e retestar rotas, aliases, 404, canonical, sitemap, prévias sociais e rollback |
| Cabeçalhos do host | Aviso externo. CSP observada contém só `upgrade-insecure-requests`, sem HSTS, `nosniff`, política de referrer/permissões ou restrição de framing no HTML amostrado | Validar o host real com o release aprovado e políticas compatíveis com fontes, iframes e demos |
| AUD-PRIV-001 / EmailJS | Alta para envio ativo. O release local oferece canais diretos com o envio desabilitado | Proprietário confirma origem, conta, destinos, templates, retenção e autoriza teste de entrega real |
| AUD-UX-001 / AUD-REC-001 / AUD-UI-001 | Baixa, parcialmente tratados. Descoberta do WhatsApp em paisagem, evidências de autoria e variações de superfície | Validar paisagem física e rever manutenção visual quando pertinente. Proprietário confirma LinkedIn, WhatsApp, HS Imãs, Self Storage, ProspectHub, currículo, formação e inglês |

## 10. Regras para futuras sessões do Codex

1. Leia primeiro este arquivo. Abra apenas código e conteúdo pertinentes à tarefa.
2. Use listagens, tamanhos e buscas direcionadas antes de abrir arquivos extensos.
3. Evite varredura integral, dependências, builds, binários e históricos sem uma necessidade definida.
4. Consulte o Git para decisões históricas específicas. Para as auditorias até 11.7.1, use `git show 838d163:<caminho>`.
5. Testes permanentes têm prioridade sobre capturas e relatórios temporários. Guarde temporários fora da documentação.
6. Faça lint e build após mudanças. Teste os fluxos afetados em navegador e evite auditoria completa para escopo pequeno.
7. Use o AGENTS.md como fonte de contexto. Atualize-o só quando mudar estado, arquitetura, regra ou pendência.
8. Substitua notas obsoletas. Evite um Markdown por alteração, uma pasta por versão, relatórios extensos ou conteúdo duplicado.
9. Mantenha respostas objetivas. Preserve escopo, qualidade técnica e decisões aprovadas.
10. Dependa de autorização para ampliar o escopo, abrir nova etapa ou publicar. Preserve trabalho local e os originais.
