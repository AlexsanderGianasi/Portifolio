# Inventário da aplicação

O build gera **56 arquivos HTML**. São 50 URLs indexáveis previstas no sitemap configurado, dois aliases de Serviços, duas páginas de erro e duas demos independentes. O navegador abriu os 56 arquivos pelas suas URLs, além de dois endereços inexistentes usados para validar a resposta 404.

| Família | Português | Inglês | Total HTML |
|---|---|---|---:|
| Home | `/` | `/en.html` | 2 |
| Sobre | `/sobre/` | `/en/about/` | 2 |
| Trajetória | `/sobre/trajetoria/` | `/en/about/journey/` | 2 |
| Catálogo de projetos | `/projetos/` | `/en/projects/` | 2 |
| Estudos de caso | `/projetos/:slug/`, `/projetos/:slug/tecnica/` | `/en/projects/:slug/`, `/en/projects/:slug/technical/` | 12 |
| Habilidades | `/habilidades/`, `/habilidades/soft-skills/` | `/en/skills/`, `/en/skills/soft-skills/` | 4 |
| Serviços | `/servicos/`, `/servicos.html` | `/en/services/`, `/services.html` | 4 |
| Serviço individual | `/servicos/:slug/` | `/en/services/:slug/` | 22 |
| Contato | `/contato/` | `/en/contact/` | 2 |
| 404 | `/404.html` | `/en/404.html` | 2 |
| Demos | `/projects/padaria/`, `/projects/odontoflow/` | As demos têm conteúdo próprio em PT | 2 |

Os slugs de projetos são `hs-imas`, `odontoflow` e `bella-massa`. Os de serviços são `landing-pages`, `sites-institucionais`, `catalogos-digitais`, `portfolios`, `lojas-virtuais`, `agentes-ia`, `agendamento`, `automacoes`, `sistemas-personalizados`, `odontoflow` e `manutencao`. Os pares por idioma e os títulos dos documentos estão no [inventário DOM e HTTP](data/routes.json).

| Área | Componentes e interações |
|---|---|
| Compartilhada | `App`, header, dropdowns Sobre/Projetos/Habilidades, menu mobile, skip link, rodapé, mascote, tema, idioma e loader de 800 ms em reload |
| Home | Hero, download de CV, links sociais, LogoLoop com hover e teclado, filtros dos três destaques, Sobre, resumo de competências e de serviços, CTA Contato |
| Trajetória | Dez capítulos, índice, hashes, leitura, scroll por gesto, roda, teclado e touch, progresso, iluminação WebGL e alternativa |
| Projetos | Busca, ordenação, grupos, categoria, tecnologia, status, tipo, flip, expansão, anterior/próximo, abas de perspectiva, galeria, zoom e iframe mobile sob demanda |
| Habilidades | Alternância hard/soft com URL, níveis de uso, detalhes de competências, evidências relacionadas, roadmap e IA |
| Serviços | Filtros, seis cards iniciais e expansão para 11, flip, detalhes compactos com abas, três planos, comparação, processo, FAQ, formulário opcional e CTA |
| Contato | Três intenções, rascunhos, links de contexto, EmailJS, área de transferência, currículo e canais diretos |
| Demos | Bella Massa é export Next.js revisado. OdontoFlow é uma entrada React/Vite com horários simulados. HS Imãs aponta para o site público externo |

## Arquivos responsáveis

- Rotas, títulos e SSR. [site-metadata.ts](../../../src/site-metadata.ts), [prerender.tsx](../../../src/prerender.tsx), [render.mjs](../../../scripts/render.mjs) e [vite.config.ts](../../../vite.config.ts)
- Conteúdo, projetos e catálogo comercial. [content.ts](../../../src/content.ts), [portfolio-projects.ts](../../../src/portfolio-projects.ts), [commercial.ts](../../../src/commercial.ts), [service-details.ts](../../../src/service-details.ts) e [skills-content.ts](../../../src/skills-content.ts)
- Navegação, preferências e movimento. [App.tsx](../../../src/App.tsx), [home-navigation.ts](../../../src/home-navigation.ts), [theme.ts](../../../src/theme.ts), [motion.ts](../../../src/motion.ts) e [journey-stage.ts](../../../src/journey-stage.ts)
- Envio e catálogo privado. [interactive.tsx](../../../src/interactive.tsx), [contact-intent.ts](../../../src/contact-intent.ts), [projects.mjs](../../../scripts/projects.mjs) e [project-import.mjs](../../../scripts/project-import.mjs)
- Assets públicos incluem imagens próprias e capas, fontes Inter e Plus Jakarta Sans, SVGs, export da padaria e PDF de currículo. O inventário de mídia e seu peso está em [assets.json](data/assets.json).
