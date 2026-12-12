# Plano de correções

As etapas abaixo são propostas para um próximo ciclo autorizado. A ordem privilegia navegação, acesso e evidência de pronto para publicação.

| Fase | Objetivo e IDs | Dependências e arquivos prováveis | Complexidade e risco | Aceite e testes |
|---|---|---|---|---|
| 01 · Bloqueios prioritários | AUD-NAV-001. Restaurar toque no header e garantir trabalho em qualquer rota. | App.tsx, CSS do header, testes de menu | Média, alto risco de foco | Toque em todos os links, PT/EN, teclado, Escape, clique fora e testes em Safari iOS físico e Chromium. |
| 02 · Funcionalidade | AUD-FUN-001, AUD-NAV-002, AUD-I18N-001. Busca, fallback e contexto. | App.tsx, site-metadata.ts, contact-intent.ts e configuração do host | Média, risco médio | Resultados equivalentes com/sem acento, deep links e histórico. 404 correto por prefixo sem trocar documento no skip link. |
| 03 · Mobile e reflow | AUD-MOB-001 e AUD-MOB-002. Conter órbita e evitar bloqueio do flip. | skills-page.css, portfolio-mascot.css, project-showcase.css | Média, risco médio | Zero excesso na faixa 767–1201, zoom/reflow e hit test de alvos em ambas as línguas. |
| 04 · Performance | AUD-PERF-001. Estabelecer orçamento por rota, dividir JS/CSS quando proveitoso e preparar imagens menores na saída de demo. | Vite, App.tsx, catálogo de assets, revisão de exportação | Alta, risco alto | Repetir CDP e Lighthouse isolados. Trajetória e Serviços ≥90 nas condições de referência e LCP ≤2,5 s nas rotas prioritárias. Demos continuam funcionais. |
| 05 · Acessibilidade | AUD-A11Y-001 antes do release, em paralelo com fase 01. Ajustar também AUD-A11Y-002. | project-presentation.tsx, App.tsx, traduções | Baixa, risco baixo | Nome acessível inclui rótulo visível nos três projetos. axe, voz e leitor de tela em modais. |
| 06 · Consistência | AUD-UI-001 e AUD-ARCH-001. Centralizar decisões de componentes e documentar fontes. | design-tokens.css, CSS por superfície, README e guias | Média, risco médio | Regressão visual claro/escuro, Semântica de estados e mapa de build correto. |
| 07 · Movimento | Reduzir custo sem perder a narrativa, associado a AUD-PERF-001. | journey-stage.ts, motion.ts, light-rays.tsx, CSS de transição | Média/alta, risco médio | Um gesto avança capítulo, escape normal e leitura estática acessível. Medir variação de CPU e dispositivo real. |
| 08 · Comercial e recrutamento | AUD-PRIV-001, AUD-UX-001 e AUD-REC-001. Clareza do contato e prova de autoria. | contact-content.ts, commercial.ts, skills-content.ts e catálogo | Média, risco médio | Cliente encontra preço e orçamento sem perder contexto. Currículo e code links abrem. Aviso de dados e estados de form em PT/EN. |
| 09 · SEO e publicação | AUD-SEO-001, auditoria do host e smoke de integrações. | scripts/render.mjs, CI e hosting escolhido | Baixa/média, dependência do host | Sitemap de 50 URLs esperadas, canonicals e hreflang, OG absoluto, HTTPS, erros e redirects, política de cabeçalhos e teste EmailJS autorizado. |

A janela de release começa após reteste dos P1. A execução em ambiente temporário de produção deve separar alteração de conteúdo, troca de fornecedor e publicação. Em cada etapa repetir os testes direcionados e a suíte de regressão.
