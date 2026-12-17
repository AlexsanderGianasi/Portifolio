# Portfólio de Alexsander Gianasi

Portfólio bilíngue de desenvolvimento web e automação. Reúne estudos de caso, competências, serviços, uma trajetória interativa e demonstrações de projetos. Usa React, TypeScript e Vite, com CSS próprio, fontes locais e ícones Lucide.

O build estático pré-renderiza as páginas em português e inglês. O navegador hidrata o shell e carrega a tela da rota sob demanda. [Arquitetura](docs/ARCHITECTURE.md) · [Decisões técnicas](docs/ARCHITECTURE_DECISIONS.md)

## Desenvolvimento

Use Node.js 24 e pnpm 12.23.0 na raiz do portfólio.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Para verificar e abrir a versão de produção:

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm preview
```

Rode `pnpm test:unit` para regras de catálogo, busca e rotas, e `pnpm test:projects` para o fluxo de importação. Para a suíte de navegador, instale o Chromium, gere o build com `PORTFOLIO_BUILD=test` e rode `pnpm test:e2e`. O perfil de teste usa IDs sintéticos e o Playwright intercepta o envio. [Configuração e matriz cross-browser](docs/TESTING.md)

Um único comando prepara o portfólio e as demos em `dist/`. A OdontoFlow é uma entrada própria do Vite. A Bella Massa é a exportação estática revisada em `public/projects/padaria/`. Em `projects/padaria/`, o manifesto dos WebP alimenta a etapa de assets e os componentes React registram uma implementação histórica. [Entradas e demos](docs/ARCHITECTURE.md#entradas-rotas-e-publicação)

| Variável | Uso |
| --- | --- |
| `PORTFOLIO_BUILD` | `local` por padrão. Use `test` para a suíte, `staging` para validação em ambiente separado e `release` para a entrega indexável |
| `SITE_URL` | URL HTTPS em staging e release. Inclua o prefixo quando a hospedagem servir em subdiretório |
| `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` | Valores públicos da integração. Em release, configure o trio ou defina `PORTFOLIO_CONTACT=off` explicitamente |
| `PLAYWRIGHT_CHANNEL` | Use `msedge` para selecionar o Microsoft Edge instalado |

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/`, `/en.html` | Portfólio, projetos em destaque, competências, currículo e contato |
| `/projetos/`, `/projetos/:slug/`, `/projetos/:slug/tecnica/` | Catálogo, visão comercial e visão técnica |
| `/sobre/` | Apresentação profissional e competências |
| `/sobre/trajetoria/` | Trajetória cinematográfica, capítulos e modo leitura |
| `/habilidades/`, `/habilidades/soft-skills/` | Perspectivas Hard e Soft Skills |
| `/servicos/`, `/servicos/:slug/` | Catálogo de serviços, planos, processo e dúvidas |
| `/contato/` | Canais diretos e formulário por intenção |
| `/404.html`, `/en/404.html` | Documentos de erro para hospedagem estática |
| `/projects/padaria/` | Bella Massa com cardápio, galeria e formulário de contato simulado |
| `/projects/odontoflow/` | OdontoFlow com tratamentos e avaliação simulada |

A Home usa três destaques configuráveis. O catálogo inclui Bella Massa e os demais projetos publicados. O HS Imãs abre no [site público](https://www.hsimas.com/). As páginas antigas de serviços continuam acessíveis, e as novas rotas em inglês ficam sob `/en/`.

## Conteúdo e manutenção

Consulte o [relatório de implementação](docs/IMPLEMENTATION.md), a [arquitetura](docs/ARCHITECTURE.md), o [design system](docs/DESIGN_SYSTEM.md), o [guia de conteúdo](docs/CONTENT_MANAGEMENT.md), a [estratégia de animações](docs/ANIMATIONS.md), os [testes](docs/TESTING.md) e o [roadmap](docs/ROADMAP.md).

- `src/content.ts` reúne os textos institucionais, o FAQ e os links de contato. `src/commercial.ts` centraliza preços em reais, benefícios, planos e mensagens de orçamento.
- Atualize as descrições e os destinos dos cartões em `src/portfolio-projects.ts`. O catálogo e suas páginas são pré-renderizados pelo script de build.
- Para enviar um site ou app novo para integração, coloque a pasta completa em [uploads/](uploads/README.md).
- Siga o [fluxo de importação de projetos](docs/PROJECT_IMPORT_WORKFLOW.md) para detectar mudanças, revisar o cadastro e publicar as visões comercial e técnica.
- A rota da Bella Massa usa a exportação estática revisada em `public/projects/padaria/`. Para atualizar a demonstração, siga o fluxo de importação e revise uma nova exportação.
- Personalize a marca, os textos, as fotos, as cores, os tratamentos e os horários de exemplo em `projects/odontoflow/clinic.ts`. Preencha os dados da clínica somente após confirmá-los. O WhatsApp aparece como ação separada quando configurado.
- O formulário principal usa a integração EmailJS existente. Os fluxos de contato da Bella Massa e de agendamento da OdontoFlow são simulações locais.

## Limitações conhecidas

Os resultados de performance locais variam por perfil e o registro `AUD-PERF-001` segue aberto. A validação física de navegação e movimento e as métricas de campo dependem de aparelhos e ambiente publicado. A hospedagem estática deve servir os documentos de erro com o status HTTP adequado. [Diagnóstico de runtime](docs/audits/portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md) · [Auditoria técnica](docs/audits/portfolio-11-4/RELATORIO-CONSOLIDADO-11-4.md)

