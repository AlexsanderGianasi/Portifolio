# Relatório de correções

## AUD-NAV-001 · P1 · Menu mobile

Na Home em perfil iPhone 13, abrir o menu e tocar em Contato deixava o visitante na Home. O foco saía do link Início com `relatedTarget` nulo. O React fechava o menu antes que o clique sintetizado pelo WebKit ativasse o novo link. A captura anterior registra o clique em um elemento da Home após o fechamento.

O Header e seus submenus passaram a fechar por perda de foco com destino externo conhecido, toque fora da barra ou ativação do link. O foco inicial, Escape e a navegação nativa foram preservados. Nenhum temporizador foi acrescentado ao fluxo. O teste permanente percorre os destinos nos dois idiomas, valida foco nas âncoras e cobre interações rápidas, teclado, mouse, tema e acesso ao PDF do currículo.

| Item | Registro |
|---|---|
| Implementação e teste | [App.tsx](../../../src/App.tsx), [stability-menu.spec.mjs](../../../tests/stability-menu.spec.mjs) |
| Antes | [Toque sem navegação](evidence/before/menu-mobile-after-tap.png), [sequência de eventos](data/before.json) |
| Depois | [Contato após um toque](evidence/after/menu-mobile-after-tap.png), [sequência de eventos](data/after.json) |
| Reteste | Chromium, Edge, Firefox e WebKit passaram nos três casos de menu por navegador. |
| Risco e estado | **Correção implementada, validação física pendente.** Falta verificar Safari em um iPhone físico. |

## AUD-A11Y-001 · P1 · Nome acessível das prévias

Os botões mostravam `Interagir` ou `Try it`, enquanto `aria-label` substituía esse texto por `Testar versão mobile` ou `Try mobile preview`. A regra `label-content-name-mismatch` apontava o botão nos três projetos em ambos os idiomas.

O mesmo texto visível agora abre o nome acessível. O contexto da prévia mobile e o título do projeto continuam disponíveis. O ícone é decorativo. Foram testadas a abertura da prévia por teclado, contenção de foco, restauração de foco, fechamento e remoção do iframe ao retornar à apresentação.

| Item | Registro |
|---|---|
| Implementação e testes | [project-presentation.tsx](../../../src/project-presentation.tsx), [stability-projects.spec.mjs](../../../tests/stability-projects.spec.mjs), [portfolio.spec.mjs](../../../tests/portfolio.spec.mjs) |
| Antes | [Prévia PT](evidence/before/preview-pt-hs-imas.png), [seis ocorrências no axe](data/before.json) |
| Depois | [Prévia PT](evidence/after/preview-pt-hs-imas.png), [rótulos e axe](data/after.json) |
| Reteste | Quatro combinações de idioma e tema, com os três projetos em cada uma. Zero violações na regra verificada. |
| Risco e estado | **Corrigido e validado.** A avaliação do conteúdo de terceiros no iframe e em tecnologia assistiva física permanece fora desta verificação. |

## AUD-FUN-001 · P2 · Busca sem diacríticos

No catálogo, `HS Imãs` retornava o projeto. `  HS IMAS  ` retornava zero resultados porque o filtro e a ordenação só convertiam maiúsculas e minúsculas. A composição Unicode também podia afetar a comparação.

A consulta e os campos pesquisáveis usam normalização NFD, remoção de marcas combinantes, letras minúsculas e compactação de espaços. O mesmo tratamento é usado na pontuação de relevância do título. A apresentação mantém a grafia original. Os testes cobrem acentos, Unicode, espaços, catálogo vazio, tecnologias, contador, filtros e ordenação.

| Item | Registro |
|---|---|
| Implementação e testes | [project-search.ts](../../../src/project-search.ts), [App.tsx](../../../src/App.tsx), [project-search.test.mjs](../../../tests/project-search.test.mjs), [stability-search.spec.mjs](../../../tests/stability-search.spec.mjs) |
| Antes | [Zero resultados para HS IMAS](evidence/before/catalog-search.png) |
| Depois | [HS Imãs encontrado](evidence/after/catalog-search.png) |
| Reteste | Dois testes unitários e dois testes de navegador em PT e EN aprovados. |
| Risco e estado | **Corrigido e validado.** A revisão abrange os campos já indexados pelo catálogo. |

## AUD-I18N-001 · P2 · Contexto de contato

Ao abrir `?reason=quote&subject=Essencial#contact-form` e trocar para inglês, a URL perdia os parâmetros e o plano selecionado. O alternador conhecia apenas o idioma e a rota, enquanto o formulário interpretava o assunto por valor localizado.

O motivo e o identificador de serviço, plano ou projeto são recuperados de uma lista de valores conhecidos. O assunto reconhecido é traduzido no novo idioma. Links antigos com `subject` conhecido continuam aceitos. A troca de idioma preserva as duas âncoras do contato. Valores livres de campos privados e parâmetros desconhecidos ficam de fora da URL gerada.

| Item | Registro |
|---|---|
| Implementação e teste | [contact-intent.ts](../../../src/contact-intent.ts), [contact-page.tsx](../../../src/contact-page.tsx), [commercial.ts](../../../src/commercial.ts), [services-store.tsx](../../../src/services-store.tsx), [App.tsx](../../../src/App.tsx), [stability-contact.spec.mjs](../../../tests/stability-contact.spec.mjs) |
| Antes | [Plano ausente em inglês](evidence/before/contact-en.png) |
| Depois | [Essential selecionado em inglês](evidence/after/contact-en.png), [estado do formulário](data/after.json) |
| Reteste | Seis casos, incluindo idas e voltas entre idiomas a partir dos 11 serviços e dos três planos. |
| Risco e estado | **Corrigido e validado.** A tradução preserva a intenção pública selecionada. Os testes usaram dados fictícios e não enviaram mensagens. |

## AUD-NAV-002 · P2 · Erro localizado e skip link

Uma rota inexistente sob `/en/` recebia o HTML português no preview. Em ambos os idiomas, o skip link apontava para o arquivo genérico `404.html`, trocando de documento e descartando caminho e consulta. O middleware escolhia um único documento e o link usava a rota nominal do erro.

Dev e preview selecionam o documento PT ou EN pelo caminho da requisição e respondem com HTTP 404. Os dois documentos estáticos usam a base absoluta do site. O skip link aponta para `#main` no endereço exibido, preserva consulta e idioma e move o foco na própria página. A alternância de idioma usa o caminho ausente equivalente e preserva a consulta e o fragmento.

| Item | Registro |
|---|---|
| Implementação e teste | [vite.config.ts](../../../vite.config.ts), [render.mjs](../../../scripts/render.mjs), [App.tsx](../../../src/App.tsx), [stability-recovery.spec.mjs](../../../tests/stability-recovery.spec.mjs) |
| Antes | [URL inglesa com erro em português](evidence/before/error-en.png), [URL e foco após o skip link](data/before.json) |
| Depois | [404 em português](evidence/after/error-pt.png), [404 em inglês](evidence/after/error-en.png), [status, URL e foco](data/after.json) |
| Reteste | Quatro casos em dev. Preview validado no Edge e nos outros três motores. |
| Risco e estado | **Corrigido e validado em dev e preview.** A regra equivalente e o status HTTP público dependem da futura hospedagem. |

## AUD-A11Y-002 · P3 · Hierarquia de títulos

O catálogo saltava diretamente de `h1` para `h3`. O card compartilhado tinha `h3` correto para a Home, em que já existe um `h2` acima da galeria.

O catálogo agora inclui um `h2` localizado e disponível na árvore de acessibilidade antes dos resultados. O componente compartilhado e sua apresentação visual continuam consistentes entre as páginas.

| Item | Registro |
|---|---|
| Implementação e teste | [App.tsx](../../../src/App.tsx), [content.ts](../../../src/content.ts), [stability-projects.spec.mjs](../../../tests/stability-projects.spec.mjs) |
| Antes | [Uma ocorrência de heading-order no catálogo](data/before.json) |
| Depois | [Catálogo](evidence/after/catalog-light.png), [axe sem ocorrência na regra](data/after.json) |
| Reteste | Dois casos aprovados, com catálogo, estado vazio e destaques da Home em PT e EN. |
| Risco e estado | **Corrigido e validado.** A verificação cobre a sequência de títulos dos dois pontos que usam os cards. |
