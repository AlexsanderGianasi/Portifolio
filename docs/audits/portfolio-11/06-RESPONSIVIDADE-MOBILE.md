# Responsividade mobile

Retrato em **320 × 568, 360 × 640, 360 × 800, 375 × 667, 375 × 812, 390 × 844, 393 × 852, 412 × 915, 414 × 896 e 430 × 932**. Paisagem em **667 × 375, 844 × 390 e 932 × 430**. A matriz dimensional usa Edge. Testes de toque usaram Edge e Chromium em perfil Pixel 7, Firefox com touch emulado e WebKit com perfil iPhone 13. [Matriz completa](data/responsive-matrix.csv) · [Retestes](data/reproductions.json)

| Página | 320 | 360 | 390 | 430 | Tablet |
|---|---|---|---|---|---|
| Home | Reflow adequado | Reflow adequado | Hero e CV cabem | Reflow adequado | Grade muda por largura |
| Trajetória | Reflow em leitura | Touch pode rolar dentro do capítulo | Índice e leitura | Reflow em leitura | Paisagem reduz altura útil |
| Projetos | Reflow adequado | Mascote sobre controle EN a 360 × 640 | Filtros cabem | Reflow adequado | Sem excesso medido |
| Habilidades | Reflow adequado | Reflow adequado | Reflow adequado | Reflow adequado | Excesso de 8–11 px |
| Serviços | Duas faces dos 11 cards aprovadas | Reflow adequado | Expandir e fechar testados | Reflow adequado | Mascote intercepta flip a 820 × 1180 |
| Contato | Reflow adequado | Reflow adequado | Intenções e estados testados | Reflow adequado | Canais se reorganizam |

O **menu WebKit é uma falha transversal**. Tocar Contato fecha o menu e deixa o visitante na origem. Teclado e rodapé abriram a página. A confirmação em iPhone físico é necessária antes de encerrar o ticket. [Menu aberto](evidences/screenshots/AUD-NAV-001-webkit-menu-aberto.png) · [Após toque](evidences/screenshots/AUD-NAV-001-webkit-apos-toque.png)

Projetos e Serviços têm alvos parcialmente cobertos pelo mascote em tamanhos específicos. A rolagem permite contornar. Contato preserva rascunhos e dá feedback, mas o WhatsApp de acesso direto fica depois do formulário. Nas demos o agendamento de OdontoFlow funcionou como simulação e os testes da Bella Massa verificaram avaliações e carregamento.

O reflow foi executado nas larguras equivalentes a 100%, 125%, 150%, 200% e 400% sobre 1280 px. Zoom nativo, pinça, teclado virtual físico, safe area e VoiceOver real permanecem pendentes.

**Nota 7,0/10.** A geometria funciona nas principais larguras. O toque em WebKit interrompe a navegação principal e a rede emulada expõe o peso do catálogo e da padaria. [Performance](10-PERFORMANCE.md) · [Projetos](evidences/screenshots/projetos-390x844-dark-viewport.png) · [Contato](evidences/screenshots/contato-390x844-dark-full.png)
