# Acessibilidade

## Nome acessível das prévias

O nome acessível começa com o texto realmente exibido, como em `Interagir · Versão mobile interativa · HS Imãs` e `Try it · Interactive mobile preview · HS Imãs`. Isso permite identificar o botão pelo rótulo visual e distinguir o projeto em controles com a mesma ação. O teste cobre o critério WCAG 2.2, 2.5.3, Label in Name, para esses controles. [W3C · Understanding Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)

| Verificação axe-core 4.14.1 | Antes | Depois |
|---|---:|---:|
| `label-content-name-mismatch` em HS Imãs, OdontoFlow e Bella Massa, em PT e EN | 6 | 0 |
| `heading-order` no catálogo de projetos | 1 | 0 |

Os quatro casos de prévia passam pelos três projetos em PT claro, PT escuro, EN claro e EN escuro. Os testes verificam abertura por teclado, texto visível e nome calculado, foco dentro do diálogo, impossibilidade de mover foco para o plano de fundo e restauração ao acionar Escape. O iframe é removido ao fechar a prévia. A navegação ao site externo do HS Imãs foi simulada no teste direcionado para verificar foco sem depender do serviço externo.

## Títulos e recuperação por teclado

A sequência do catálogo é `h1` da página, `h2` da coleção e `h3` dos projetos. Em PT e EN, o teste automatizado verifica os títulos dos resultados, a coleção sem resultados e a seção de projetos na Home. O `h2` do catálogo usa a classe de conteúdo visualmente oculto já utilizada no portfólio.

Na 404, Tab exibe o skip link nos perfis Edge, Chromium e Firefox. O teste no WebKit para Windows atribui foco ao link devido ao comportamento de teclado do ambiente. Enter move o foco ao `main` do endereço atual nos quatro navegadores. No menu, Escape retorna o foco ao botão que o abre e a navegação por teclado segue os links originais. [Detalhes do teste por navegador](04-NAVEGACAO-CROSS-BROWSER.md#recuperação-de-endereços-inexistentes)

Os resultados se referem aos casos avaliados. Uma declaração de conformidade integral com WCAG exigiria cobertura adicional, incluindo testes com tecnologias assistivas. [Testes de prévias e títulos](../../../tests/stability-projects.spec.mjs) · [Dados antes](data/before.json) · [Dados depois](data/after.json)
