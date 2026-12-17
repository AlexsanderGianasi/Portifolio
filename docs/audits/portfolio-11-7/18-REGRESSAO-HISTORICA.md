# Regressão histórica

| Registro | Reprodução atual e estado |
| --- | --- |
| AUD-NAV-001 | Toque no menu e nos submenus do WebKit volta a percorrer Home, Sobre, Trajetória, Projetos, Habilidades, Serviços e Contato nos dois idiomas. Validado no WebKit Windows. Safari físico segue pendente. |
| AUD-NAV-002 | 404 en e pt, navegação com skip link e status preservado no preview e no smoke. Host público ainda depende da regra implantada. |
| AUD-A11Y-001 | Nome acessível da prévia inclui o texto visível e contexto do projeto. Em quatro variações por idioma/tema, a prévia abre com teclado e fecha com retorno de foco. |
| AUD-A11Y-002 | Títulos e landmarks foram revistos no catálogo, Home e 404. A suíte confirmou a hierarquia e o destino do skip link. |
| AUD-A11Y-003 | A prévia sobreposta mantém a contenção e devolve o foco ao acionador. Os testes da própria implementação cobrem o alvo interno e a restauração em WebKit, Firefox e Chromium. |
| AUD-FUN-001 | Busca sem acentos, seleção de filtros e ordenação passaram. |
| AUD-FUN-002 | Estado malformado nos filtros de sessão é tratado na suíte de busca e normalização. |
| AUD-MOB-001 | Reflow de Hard/Soft Skills passou nas quatro rotas e em 89 larguras do ensaio. A ampliação de texto de 200% revelou um problema separado. |
| AUD-MOB-002 | Centros amostrados sem sobreposição do mascote na matriz. O teste usa toques reais do navegador em controles que eram historicamente interceptados. |
| AUD-MOB-003 | Paisagem com menu e submenu abriu até o último link e preservou foco. |
| AUD-MOB-004 | Redimensionar após flip não perdeu o estado na suíte. Resta validar mudança de orientação em aparelho. |
| AUD-I18N-001 | Os 11 serviços e três planos mantiveram o contexto de orçamento na troca PT/EN. A suíte cobre URLs diretas, recarga e histórico. |
| AUD-PERF-001 | Continua aberto. Custos de runtime e título tardio da Bella Massa têm séries próprias. |
| AUD-PRIV-001 | Aviso e destino observável no build de teste validados. Retenção, titularidade e entrega real permanecem pendentes. |
| AUD-SEO-001 | Sitemap e canônicas verificados no release local. O sitemap servido no domínio público consultado ainda retornou 404. |
| AUD-ARCH-001 | README, pipeline limpo, rotas e separação das demos conferidos contra o artefato. |
| AUD-UX-001 | Rótulos do menu e caminho de catálogo estão mais explícitos. WhatsApp abaixo da dobra em paisagem permanece em Contato. |
| AUD-REC-001 | Vínculos técnicos e tipagem dos casos demonstráveis. Autoria granular e alegações do PDF dependem do proprietário. |
| AUD-UI-001 | Tokens, foco e identidade mantidos. Regras locais de superfície e densidade continuam a exigir revisão contextual. |
| AUD-DEP-001 | O lockfile usa minimatch 11.0.10 e a consulta de dependências atual não retornou o alerta histórico. |

[Backlog original](../portfolio-11/18-BACKLOG-DE-PROBLEMAS.md) · [Referência 11.6](../portfolio-11-6/data/issues-status.json) · [Suítes](data/tests.json) · [Matriz](data/responsive.json) · [Resultados estruturados](data/issues-status.json)
