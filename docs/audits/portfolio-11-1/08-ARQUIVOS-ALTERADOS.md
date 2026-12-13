# Arquivos alterados

## Aplicação

| Arquivo | Alteração |
|---|---|
| [src/App.tsx](../../../src/App.tsx) | Ativação do menu, pesquisa, título semântico e navegação contextual em Contato e 404. |
| [src/project-search.ts](../../../src/project-search.ts) | Normalização compartilhada para consulta, campos pesquisáveis e relevância. |
| [src/project-presentation.tsx](../../../src/project-presentation.tsx) | Texto visível no nome acessível de cada prévia. |
| [src/content.ts](../../../src/content.ts) | Título de coleção acessível em PT e EN. |
| [src/contact-intent.ts](../../../src/contact-intent.ts) | Leitura, validação e tradução da intenção comercial. |
| [src/contact-page.tsx](../../../src/contact-page.tsx) | Sincronização da intenção escolhida no formulário com o alternador de idioma. |
| [src/commercial.ts](../../../src/commercial.ts) | Slugs dos três planos, com os valores e nomes existentes. |
| [src/services-store.tsx](../../../src/services-store.tsx) | Links contextualizados por serviço ou plano. |
| [vite.config.ts](../../../vite.config.ts) | Fallback de HTML localizado com HTTP 404 em dev e preview. |
| [scripts/render.mjs](../../../scripts/render.mjs) | Base absoluta do site nas duas páginas estáticas de erro. |

## Validações

| Arquivo | Cobertura |
|---|---|
| [package.json](../../../package.json) | Comando `pnpm test:unit` usando o executor do Node.js. |
| [tests/project-search.test.mjs](../../../tests/project-search.test.mjs) | Normalização, Unicode, espaços e pontuação. |
| [tests/portfolio.spec.mjs](../../../tests/portfolio.spec.mjs) | Localizador da prévia com o nome acessível corrigido. |
| [tests/stability-menu.spec.mjs](../../../tests/stability-menu.spec.mjs) | Toque, teclado, mouse, foco, destinos e quebra responsiva. |
| [tests/stability-projects.spec.mjs](../../../tests/stability-projects.spec.mjs) | Prévias, foco, temas, idiomas e semântica. |
| [tests/stability-search.spec.mjs](../../../tests/stability-search.spec.mjs) | Consultas PT/EN, filtros, ordenação e contador. |
| [tests/stability-contact.spec.mjs](../../../tests/stability-contact.spec.mjs) | Contexto dos serviços, planos e projetos, histórico e parâmetros. |
| [tests/stability-recovery.spec.mjs](../../../tests/stability-recovery.spec.mjs) | Erros PT/EN, status HTTP, skip link e recuperação da navegação. |

Esta pasta reúne dez relatórios, dados estruturados, capturas antes e depois e uma gravação. O diff dos arquivos da aplicação ficou em dez arquivos. A suíte de testes e o comando de testes unitários ocupam os outros oito. Estilos, lockfile, conteúdo dos projetos, originais em `uploads/` e evidências 11.0 foram preservados.
