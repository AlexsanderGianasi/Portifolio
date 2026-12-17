# Backlog final

## AUD-A11Y-004 · Ampliação de texto cria rolagem horizontal

| Campo | Evidência |
| --- | --- |
| Severidade e categoria | P2 · Acessibilidade e responsividade |
| Página e ambiente | Projetos e Hard Skills, PT e EN, claro, 640 × 768, Edge 159 e Firefox 159 headless |
| Estado inicial | Documento carregado e viewport a 640 CSS px, com movimento reduzido. |
| Reprodução | Abra `/projetos/`, `/en/projects/`, `/habilidades/` ou `/en/skills/`. No navegador de teste, aplique `html { font-size: 200% !important }` e meça `scrollWidth` e `scrollX` após `scrollTo(9999, 0)`. [Script](scripts/text-resize.mjs) |
| Esperado | O conteúdo de leitura e os controles se reorganizam quando o texto aumenta, sem que o cabeçalho cubra o logotipo. |
| Observado | Projetos permite aproximadamente 257–264 px de rolagem lateral em PT e EN. Em Hard Skills, aproximadamente 130 px em PT e 54 px em EN. As capturas mostram a marca sobreposta pelo seletor de tema. 8 de 8 combinações reproduziram rolagem. |
| Causa provável | Elementos mínimos dimensionados em rem e blocos em grid ou flex sem espaço suficiente. O script identifica capas de cards e títulos das competências entre os retângulos fora da viewport. Essa observação não isola a regra CSS responsável. |
| Impacto | Navegar e ler exige deslocamento lateral ao ampliar o texto. Reflow em largura padrão e ampliação de texto são recortes distintos. |
| Correção recomendada | Rever mínimos dos cards, compatibilidade dos títulos com wrapping e quebra do header. Repetir PT/EN com ampliação nativa e 320 CSS px. Complexidade e risco médios pela sobreposição com breakpoints e cards. |
| Dependência externa | Confirmação com controle nativo de texto do navegador e dispositivos físicos antes de classificar conformidade ampla. |

[Medições](data/text-resize.json) · [Projetos](evidence/screenshots/text-resize-projetos.png) · [Habilidades](evidence/screenshots/text-resize-habilidades.png)

## AUD-UX-002 · Formulário desabilitado avisa após o preenchimento

| Campo | Evidência |
| --- | --- |
| Severidade e categoria | P2 · Contato e expectativa comercial, condicionado ao modo desabilitado |
| Página e ambiente | `/en/contact/?reason=other#contact-form` no Edge, staging e release desabilitados, esquema e viewport padrão do smoke. |
| Reprodução | Abra Contato no perfil com `PORTFOLIO_CONTACT=off`. Digite dados fictícios e acione Send message. |
| Esperado | A disponibilidade do envio e o canal direto aparecem antes de solicitar tempo e dados do visitante. |
| Observado | O formulário aceita todos os campos. A indisponibilidade é informada ao enviar, com rascunho preservado e link de e-mail. Duas reproduções nos dois perfis sem envio. |
| Causa | O estado indisponível é resolvido após chamar o transporte de e-mail, no fluxo de submit. |
| Impacto | Abandono ou repetição de preenchimento durante bloqueios do provedor ou operação planejada sem integração. |
| Correção recomendada | Expor a indisponibilidade e os canais antes da entrada dos dados. Testar a mesma orientação em Serviços e nas três intenções. Complexidade baixa e risco baixo/médio de regressão na hidratação do estado. |
| Dependência externa | A verificação do formulário habilitado com entrega real depende da conta e de autorização. |

[Smoke e rascunho](data/host-smoke.json) · [Transporte](../../../src/email-delivery.ts)

## AUD-IMP-001 · Registro parcial recebe erro genérico

| Campo | Evidência |
| --- | --- |
| Severidade e categoria | P3 · Ferramenta local de catálogo |
| Ambiente | Node 24, fixture isolada de CLI, sem interface gráfica, viewport, tema ou idioma do site. |
| Reprodução | Use o registro sintético `{"version":1,"entries":[null]}` e rode `projects validate` no workspace isolado do script. |
| Esperado | Recusar a entrada com diagnóstico que identifique o índice ou tipo do registro inválido. |
| Observado | A CLI interrompe com exit 1 e mensagem de desestruturação de `source` em `null`. Os outros cinco cenários incluem caso válido, duplicata, arquivos ausentes, campos incompletos e versão inválida. |
| Impacto e correção | O build falha com segurança, mas a recuperação do arquivo exige ler o código. Validar objeto por entrada antes de desestruturar. Complexidade e risco baixos. |

[Fixture](scripts/import-fixtures.mjs) · [Diagnóstico](data/import-fixtures.json)

## AUD-PERF-001 · Runtime e inicialização da Bella Massa

P1 histórico aberto. Refaça a coleta fria no perfil comparável a 390 × 844 com CPU 4×, RTT de 150 ms e observação de oito segundos. As rotas prioritárias e a demo Bella Massa preservam os controles úteis, com metas pendentes e custo de composição observado localmente. O tratamento do título deve ocorrer no projeto autorizado e passar por nova exportação. A recomendação detalhada depende das séries de runtime, título e traces reunidas no relatório de performance. [Performance](11-PERFORMANCE.md) · [Diagnóstico original](../portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md)

AUD-UX-001, AUD-REC-001 e AUD-UI-001 permanecem parcialmente tratados. O destaque de WhatsApp em paisagem, a autoria granular e a manutenção das variantes de superfície seguem como oportunidades verificadas. [Estado histórico](18-REGRESSAO-HISTORICA.md) · [Prontidão](21-BLOQUEADORES-DE-PUBLICACAO.md)
