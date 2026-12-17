# Navegadores

| Motor | Versão | Recorte |
| --- | --- | --- |
| Edge | 159.0.4402.55 | 89 testes globais |
| Chromium | 159.0.8154.6 | 36 execuções |
| Firefox | 159.0 | 36 execuções |
| WebKit | 27.2 | 36 execuções |

Os quatro rodaram headless em Windows, com suporte declarado no probe para WebGL e backdrop-filter. WebKit não representa Safari em iPhone ou iPad físico. As 108 execuções cross-browser e os 89 testes no Edge passaram, sem retries ou casos ignorados. O timeout histórico do guia Firefox durante concorrência não se repetiu nesta execução. A matriz conserva os mesmos limites e assertions. [Versões](data/browser-versions.json) · [Relatórios](data/tests.json)

Os caminhos de foco, iframes, dropdowns, toque, paisagem, flips, links, suporte de fontes e recuperação foram combinados com os ensaios visuais. O defeito do fechamento prematuro no WebKit e o retorno de foco da prévia foram novamente exercitados nas suítes. [Regressão histórica](18-REGRESSAO-HISTORICA.md)
