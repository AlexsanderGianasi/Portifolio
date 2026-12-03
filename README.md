# Portfólio de Alexsander Gianasi

Portfólio bilíngue em React, TypeScript e Vite, com CSS próprio e ícones Lucide.

## Desenvolvimento

Use Node.js 24 e pnpm 12.23.0 na raiz do portfólio.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Para verificar e abrir a versão de produção:

```sh
pnpm lint
pnpm build
pnpm preview
```

Para a suíte Playwright, rode `pnpm exec playwright install chromium` e depois `pnpm test:e2e` com o build atualizado.

Um único build gera o portfólio e as páginas da Bella Massa e da OdontoFlow em `dist/`. Defina `SITE_URL` antes do build para incluir URLs canônicas, `hreflang` e metadados de compartilhamento do portfólio. Inclua o subdiretório na URL se a hospedagem servir o site abaixo da raiz.

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/`, `/en.html` | Portfólio, projetos em destaque, competências, currículo e contato |
| `/projetos/`, `/projetos/:slug/`, `/projetos/:slug/tecnica/` | Catálogo, visão comercial e visão técnica |
| `/sobre/`, `/contato/` | Trajetória e formulário |
| `/servicos/`, `/servicos/:slug/` | Catálogo de serviços, planos, processo e dúvidas |
| `/404.html` | Página de erro para hospedagem estática |
| `/projects/padaria/` | Bella Massa com cardápio, galeria e formulário de contato simulado |
| `/projects/odontoflow/` | OdontoFlow com tratamentos e avaliação simulada |

A Home usa três destaques configuráveis. O catálogo inclui Bella Massa e os demais projetos publicados. O HS Imãs abre no [site público](https://www.hsimas.com/). As páginas antigas de serviços continuam acessíveis, e as novas rotas em inglês ficam sob `/en/`.

## Conteúdo e manutenção

Consulte o [relatório de implementação](docs/IMPLEMENTATION.md), a [arquitetura](docs/ARCHITECTURE.md), o [design system](docs/DESIGN_SYSTEM.md), o [guia de conteúdo](docs/CONTENT_MANAGEMENT.md), a [estratégia de animações](docs/ANIMATIONS.md), os [testes](docs/TESTING.md) e o [roadmap](docs/ROADMAP.md).

- `src/content.ts` reúne os textos institucionais, o FAQ e os links de contato. `src/commercial.ts` centraliza preços em reais, benefícios, planos e mensagens de orçamento.
- Atualize as descrições e os destinos dos cartões em `src/portfolio-projects.ts`. As páginas locais são entradas do Vite e são pré-renderizadas pelo script de build.
- Para enviar um site ou app novo para integração, coloque a pasta completa em [uploads/](uploads/README.md).
- Siga o [fluxo de importação de projetos](docs/PROJECT_IMPORT_WORKFLOW.md) para detectar mudanças, revisar o cadastro e publicar as visões comercial e técnica.
- A rota da Bella Massa usa a exportação estática revisada em `public/projects/padaria/`. Para atualizar a demonstração, siga o fluxo de importação e revise uma nova exportação.
- Personalize a marca, os textos, as fotos, as cores, os tratamentos e os horários de exemplo em `projects/odontoflow/clinic.ts`. Preencha os dados da clínica somente após confirmá-los. O WhatsApp aparece como ação separada quando configurado.
- O formulário principal usa a integração EmailJS existente. Os fluxos de contato da Bella Massa e de agendamento da OdontoFlow são simulações locais.

