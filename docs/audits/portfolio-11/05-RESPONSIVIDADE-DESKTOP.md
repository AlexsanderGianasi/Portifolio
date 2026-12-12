# Responsividade em desktop

A matriz cobre notebooks de 1280 × 720, 1366 × 768 e 1440 × 900. Inclui desktops de 1600 × 900, 1920 × 1080, 2560 × 1440 e 3840 × 2160 e ultrawides de 2560 × 1080 e 3440 × 1440. Foram usadas viewports em pixels CSS, Edge e o build estático. [Matriz](data/responsive-matrix.csv)

| Verificação | Resultado |
|---|---|
| Primeira dobra | O LogoLoop termina na altura da viewport nos exemplos de grade desktop. Projetos começa 29–32 px abaixo em 1280, 1440, 1920 e 3840. |
| Contêiner | O espaço lateral cresce em ultrawide e a leitura permanece centrada. Contato usa duas colunas. |
| Projeto expandido | 1.152 px em 1.440 px, equivalente a 80%. Os três casos devolveram o foco ao card. |
| Serviços | 11 cards com duas faces verificadas. A suíte checou altura mínima de 44 px nos botões e ausência de scrollbar. |
| Reflow | Habilidades permite rolagem horizontal perto de 1.200 px. O problema some nos desktops maiores medidos. |
| Foco | Skip link chega ao main nas páginas principais. Nas URLs desconhecidas, troca de documento. Prévia de projeto tem divergência entre rótulo visível e nome acessível. |

**Nota 8,5/10.** Boa largura de leitura e hierarquia na primeira dobra. Os menus em duas funções, camadas de interação e foco em páginas de erro merecem ajuste. [Home](evidences/screenshots/home-1440x900-dark-viewport.png) · [Habilidades](evidences/screenshots/habilidades-1440x900-dark-viewport.png) · [Contato](evidences/screenshots/contato-1440x900-dark-viewport.png)
