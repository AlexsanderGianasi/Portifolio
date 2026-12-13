# Navegação cross-browser

## Menu

O rastreamento começa com o menu aberto. Foram registrados `pointerdown`, `pointerup`, `touchstart`, `touchend`, foco, perda de foco, `focusout` e `click` em fase de captura. Em WebKit, `focusout` com `relatedTarget: null` podia ocorrer antes de `click`. Antes da correção, o link saía da área interativa e o clique atingia a Home. Depois da correção, o mesmo toque chega ao link Contato e abre `/contato/`. Edge, Chromium e Firefox já completavam esse toque na reprodução anterior. [Eventos antes](data/before.json) · [Eventos depois](data/after.json) · [Gravação WebKit](evidence/recordings/webkit-menu.webm)

| Motor | Ambiente | Cobertura no preview |
|---|---|---|
| Chromium 159.0.8154.6 | Playwright no Windows, perfil Pixel 7 | Menu PT, menu EN, mouse e teclado, quatro casos de erro. |
| Firefox 159.0 | Playwright no Windows, touch emulado com viewport responsiva | Menu PT, menu EN, mouse e teclado, quatro casos de erro. |
| WebKit 27.2 | Playwright no Windows, perfil iPhone 13 | Menu PT, menu EN, mouse e teclado, quatro casos de erro. |
| Microsoft Edge 159.0.4402.55 | Playwright no Windows, perfil Pixel 7 e desktop | Menu PT, menu EN, mouse e teclado, quatro casos de erro na suíte global. |

Os casos de toque alternam `320×568`, `360×640`, `390×844`, `430×932`, `768×1024` e `844×390`. Em cada idioma, percorrem Início, Sobre, Minha trajetória, Projetos, Portfólio, Habilidades, Visão geral, Hard Skills, Soft Skills, Serviços e Contato, incluindo Contato a partir da Trajetória. Também conferem o PDF do currículo, a alternância de idioma e o tema salvo. O teste com mouse e teclado cobre abertura por Enter, foco inicial, Escape, clique fora, alternância repetida e hover desktop em `1440×900`.

| Captura | Antes | Depois |
|---|---|---|
| Header mobile com menu | [Antes](evidence/before/menu-mobile.png) | [Depois](evidence/after/menu-mobile.png) |
| Após tocar em Contato | [Antes](evidence/before/menu-mobile-after-tap.png) | [Depois](evidence/after/menu-mobile-after-tap.png) |
| Header desktop | [Antes](evidence/before/header-desktop.png) | [Depois](evidence/after/header-desktop.png) |
| Dropdown desktop | [Antes](evidence/before/dropdown-desktop.png) | [Depois](evidence/after/dropdown-desktop.png) |

Safari em iPhone físico permanece pendente. Os perfis de Android e tablet também são emulados.

## Recuperação de endereços inexistentes

O acesso direto e o reload retornaram 404 genuíno em português e inglês, incluindo caminhos aninhados e endereços com parâmetros e fragmentos. Tab trouxe foco ao skip link no Edge, Chromium e Firefox. O WebKit emulado no Windows saltou links comuns com Tab e Alt+Tab também em um HTML mínimo. Nesse perfil, o teste atribui foco ao link e verifica a visibilidade e a ativação por Enter. Nos quatro navegadores, Enter moveu o foco para `main`, mantendo o mesmo documento, a consulta e o caminho solicitado. A suíte também verificou os links da Home, do header e do footer, o tema salvo e a troca de idioma. [Testes](../../../tests/stability-recovery.spec.mjs) · [Resultados](data/test-results.json) · [Playwright · navegação de links em WebKit](https://github.com/microsoft/playwright/issues/5609)

| Ambiente | Resultado |
|---|---|
| Vite dev | Quatro casos aprovados, com `Content-Type: text/html` e status HTTP 404. |
| Vite preview | Edge, Chromium, Firefox e WebKit aprovados no build estático. |
| Hospedagem definitiva | Validação pendente. O host deverá servir `404.html` ou `en/404.html` segundo o prefixo, com resposta 404 e URL solicitada preservada. |
