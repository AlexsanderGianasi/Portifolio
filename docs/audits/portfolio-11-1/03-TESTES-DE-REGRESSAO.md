# Testes de regressão

## Base e execução final

Ambiente Windows com Node.js `24.13.1`, pnpm `12.23.0`, build Vite e Playwright. O commit base era `2d698d4` com árvore limpa. Lint, typecheck e build já passavam. A suíte existente no Edge tinha 47 aprovações. Os seis defeitos foram reproduzidos separadamente porque esse conjunto anterior não exercitava os cenários que falhavam. [Suíte antes](data/playwright-before.json) · [Reproduções antes](data/before.json)

| Verificação | Resultado |
|---|---|
| `pnpm lint` | Aprovado, zero avisos do ESLint. |
| `pnpm typecheck` | Aprovado. |
| `pnpm build` | Aprovado. Build cliente, SSR usado pelo prerender e documentos estáticos gerados. |
| `pnpm test:unit` | 2 aprovados, zero reprovados ou ignorados. |
| `pnpm test:projects` | 4 aprovados, zero reprovados ou ignorados. |
| `pnpm test:e2e` no Edge sobre o build | 68 aprovados, zero reprovados ou ignorados. |
| Menu e recuperação no Chromium, Firefox e WebKit | 21 aprovados, sete por motor. |
| Recuperação em dev | 4 aprovados. Os mesmos cenários foram repetidos no preview. |
| Recuperação no Edge após ajuste da asserção de visibilidade | 4 aprovados. |
| axe-core | Sete verificações direcionadas em catálogo e diálogos. Zero violações nas regras avaliadas. |

A suíte global inclui Home, Trajetória, Projetos, Habilidades, Serviços, Contato, dropdowns, flip cards, modais, filtros, formulários, tema, idiomas, toque, teclado e movimento reduzido. O caso de envio existente usa interceptação do EmailJS. Os testes de importação usam diretório temporário para exercitar rascunhos e proteger a origem. [Suíte depois](data/playwright-after.json) · [Resultados estruturados](data/test-results.json)

Para reproduzir os testes do preview na raiz do projeto, use os comandos abaixo com os navegadores do Playwright instalados.

```powershell
pnpm build
$env:PLAYWRIGHT_CHANNEL = 'msedge'
pnpm test:e2e
Remove-Item Env:PLAYWRIGHT_CHANNEL
pnpm test:e2e tests/stability-menu.spec.mjs tests/stability-recovery.spec.mjs --browser=all
```

## Retestes por correção

| ID | Reteste direcionado durante a implementação | Cobertura permanente |
|---|---|---|
| AUD-NAV-001 | 9 aprovados em três motores antes de avançar. | 3 casos por motor, com 12 destinos por idioma e interações de mouse e teclado. |
| AUD-A11Y-001 | 4 aprovados nos temas e idiomas. | 4 cenários × 3 projetos, com nomes, foco, Escape e abertura de iframe. |
| AUD-FUN-001 | 2 unitários e 2 de navegador aprovados. | Normalização, termos exatos e sem acento, filtros, ordenação, contador e estado vazio. |
| AUD-I18N-001 | 6 aprovados. | 11 serviços, três planos, projeto, contato profissional, outros assuntos, acesso direto, refresh e histórico. |
| AUD-NAV-002 | 4 aprovados em dev e 4 no preview antes da rodada cross-browser. | URLs inválidas PT/EN, status, fragmentos, foco, header, footer e preferência de tema. |
| AUD-A11Y-002 | 2 aprovados em PT e EN. | Catálogo preenchido, sem resultados e hierarquia dos destaques na Home. |

A primeira rodada de menu tinha localizadores que consultavam links ocultos e um clique externo situado dentro da barra. O teste de prévia também assumia que o foco inicial sempre cairia no botão Fechar, embora o diálogo possa escolher outro controle interno. Esses testes foram ajustados para observar o comportamento esperado. Na primeira rodada cross-browser, três casos da 404 falharam no passo de Tab em WebKit. O [teste mínimo](data/keyboard-probe.txt) encontrou o mesmo comportamento sem código do portfólio. A rodada final confirma a ativação pelo teclado em WebKit após atribuir foco ao link e mantém o teste de Tab nos outros motores. [Detalhes cross-browser](04-NAVEGACAO-CROSS-BROWSER.md#recuperação-de-endereços-inexistentes)

## Capturas e limites

Foram registradas 16 capturas antes e 16 depois, mais uma gravação do menu em WebKit. Os pares cobrem desktop, mobile, dropdown, catálogo, formulário, erro e prévias nos dois temas. O detector da skill Impeccable retornou zero achados nos três componentes verificados. A comparação de pixels foi usada para identificar variações, com inspeção dos estados esperados do menu, da busca, do Contato e da 404. [Evidências](evidence/) · [Comparação](data/visual-comparison.json)

Os totais da matriz cross-browser representam execuções dos mesmos casos em motores diferentes. A validação física em iPhone, o envio real de mensagens e a resposta do futuro host continuam pendentes. [Pendências](09-PENDENCIAS-E-PROXIMA-FASE.md)
