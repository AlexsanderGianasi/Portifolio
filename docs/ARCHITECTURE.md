# Arquitetura

O portfólio é um site estático bilíngue em React, TypeScript e Vite. O desenvolvimento serve templates com Vite. O build entrega HTML pré-renderizado e módulos do navegador em `dist/`. A hidratação ativa as interações no DOM pré-renderizado.

```mermaid
flowchart LR
  HTML[Entradas HTML] --> Vite[Build cliente do Vite]
  Routes[Rotas e catálogos] --> Preview[Dev e preview do Vite]
  Routes --> Render[scripts/render.mjs]
  Vite --> Manifest[Manifesto de chunks e CSS]
  Manifest --> Render
  SSR[src/prerender.tsx] --> Render
  Render --> Dist[dist]
  Export[Export revisado da Bella Massa] --> Render
  Dist --> Browser[src/main.tsx no navegador]
  Browser --> Screen[Tela da rota sob demanda]
  Browser --> App[App e shell]
  Screen --> App
```

## Entradas, rotas e publicação

| Arquivo ou pasta | Responsabilidade |
|---|---|
| `vite.config.ts` | Entradas HTML, metadados iniciais, preview com erro localizado, exclusão de fontes privadas e modo de revisão local |
| `src/site-metadata.ts` | Caminhos PT/EN, expansão de rotas por slug e metadados gerados a partir dos catálogos publicados |
| `src/route-screens.ts` | Chunks exclusivos de Trajetória, Habilidades, Serviços e Contato. Hard e Soft compartilham a tela |
| `src/main.tsx` | Resolução da tela, compatibilidade com âncoras antigas, hidratação ou montagem em desenvolvimento |
| `src/App.tsx` e `src/site-shell.tsx` | Composição da tela e do shell. O shell implementa cabeçalho, rodapé, foco e navegação |
| `src/prerender.tsx` e `scripts/render.mjs` | HTML da mesma árvore React, manifesto de preload, base relativa, arquivos de rota, metadados e saídas auxiliares |
| `projects/odontoflow/` | Entrada própria do Vite, configuração da clínica e agendamento simulado |
| `public/projects/padaria/` | Export estático ativo da Bella Massa. O build adapta URLs e verifica os derivados WebP em sua cópia de publicação |
| `projects/padaria/` | Fonte React histórica da padaria e manifesto ativo dos WebP. A rota pública usa o export de `public/projects/padaria/` |

A entrada principal e os aliases antigos de Serviços são HTML do Vite. O script acrescenta páginas profundas, perspectivas comerciais e técnicas, e rotas localizadas de erro. As páginas geradas mantêm uma base relativa que também funciona sob subdiretório. A OdontoFlow é pré-renderizada pelo mesmo pipeline. A Bella Massa mantém seu runtime próprio e é copiada pelo Vite a partir de `public/`. [Entradas e preview](../vite.config.ts) · [Prerender](../scripts/render.mjs) · [Imagens Bella Massa](../scripts/prepare-bakery.mjs)

Defina `SITE_URL` para gerar as URLs canônicas, alternativas, sitemap e metadados de compartilhamento. Inclua o subdiretório quando o host usar um prefixo. A entrega serve `dist/`. Configure o host com erro HTTP 404 e o documento no idioma da rota. O preview valida a configuração local. [README](../README.md) · [Fluxo de publicação de projetos](PROJECT_IMPORT_WORKFLOW.md)

## Conteúdo, estado e fronteiras

| Área | Fonte e contrato |
|---|---|
| Identidade e UI | `profile.ts` concentra dados e links, `content.ts` fornece o vocabulário bilíngue comum e os arquivos de cada tela guardam o conteúdo específico |
| Projetos | `portfolio-projects.ts` guarda slug, visões, mídia, destaques e destino. O filtro de catálogo usa estado local e restauração validada de sessionStorage por idioma |
| Comercial | `commercial.ts` concentra serviços, preços em BRL, planos e categorias. `service-price.tsx` apresenta preços do catálogo em cards e detalhes. Textos complementares ficam em `service-details.ts` |
| Tema | Script inicial e store em `theme.ts`, persistência em localStorage, modo sistema e sincronização por matchMedia |
| Idioma e perspectiva | O endereço e o idioma do HTML determinam a árvore inicial. Histórico mantém perspectiva técnica e Hard/Soft. Contato traduz intenção, assunto e âncoras conhecidas |
| Formulários | `contact-intent.ts` interpreta parâmetros. `contact-page.tsx` mantém rascunhos por intenção. `interactive.tsx` carrega EmailJS sob demanda no envio |
| Diálogos e cards | `project-showcase.tsx` compartilha flip. Diálogos nativos mantêm foco e fluxo editorial próprios. `window-motion.ts` compartilha a animação de expansão |
| Trajetória | `journey.tsx` renderiza capítulos. `journey-stage.ts`, `journey-gestures.ts`, `journey-progress.ts` e `journey-spatial.ts` tratam modo, gesto, índice, câmera e transições |

O header mantém estado local do menu e deriva a seção ativa da rolagem. A preferência de leitura da Trajetória fica em localStorage. A posição do catálogo é um valor de sessão de uso único. A URL carrega navegação e intenção. O estado de RAF, animações e observadores fica no controlador que os cria. [Sistema de movimento](ANIMATIONS.md) · [Trajetória](JOURNEY_MOTION_SYSTEM.md)

## Manutenção por tarefa

- **Página ou rota:** altere o caminho e o título em `site-metadata.ts`, confira a versão localizada, mantenha o manifesto de tela se houver módulo exclusivo e valide acesso direto, histórico e 404 no preview.
- **Projeto:** use o scanner, leia a origem e registre um rascunho bilíngue por slug. Valide contexto, assets, dados e links antes de solicitar publicação. [Fluxo de importação](PROJECT_IMPORT_WORKFLOW.md)
- **Serviço ou tradução:** edite `commercial.ts` e a seção correspondente de `service-details.ts`. Confira categoria, formato do preço, intenção do Contato e links nas duas línguas. [Guia de conteúdo](CONTENT_MANAGEMENT.md)
- **Token ou componente:** localize a folha da superfície e preserve foco e movimento reduzido. Preste atenção à ordem de importação em `main.tsx` e ao CSS exclusivo carregado com a tela. [Design system](DESIGN_SYSTEM.md)
- **Falha local:** rode typecheck, build e preview. Se funcionar em dev e falhar no preview, confira base, HTML pré-renderizado e os hints gerados. Para erro no Playwright, abra o trace da execução que falhou. [Testes](TESTING.md)

[Decisões de arquitetura](ARCHITECTURE_DECISIONS.md) · [Auditoria 11.4](audits/portfolio-11-4/RELATORIO-CONSOLIDADO-11-4.md)
