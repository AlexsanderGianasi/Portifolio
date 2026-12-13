# Resumo executivo

Os seis problemas autorizados no Portfólio 11.1 foram reproduzidos e tiveram correções implementadas. Cinco estão validados nos ambientes disponíveis. A navegação mobile passou nos perfis emulados e aguarda confirmação no Safari de um iPhone físico. A página de erro foi validada em dev e no preview. Sua resposta no domínio público depende da configuração da hospedagem.

- O menu mobile abre o destino no primeiro toque. Links de âncora levam o foco à seção correta.
- Os controles de prévia anunciam o rótulo exibido e o projeto. O catálogo segue a sequência `h1`, `h2`, `h3`.
- A busca encontra `HS Imãs` com ou sem acentos e lida com espaços extras.
- A troca PT/EN mantém a seleção pública dos 11 serviços, dos três planos e a intenção de contato. Links antigos com assuntos conhecidos continuam funcionando.
- Endereços ausentes respondem com HTTP 404 no idioma correspondente. O skip link leva o foco ao conteúdo na URL atual.

Lint, typecheck e build aprovados em Node.js 24 com pnpm. A suíte global aprovou 68 testes, incluindo os 47 existentes. Também passaram dois testes unitários e quatro de integração da importação. O axe-core passou de sete ocorrências para zero nas regras e telas direcionadas. Os quatro navegadores e sua cobertura constam no [relatório cross-browser](04-NAVEGACAO-CROSS-BROWSER.md) e os totais por execução no [relatório de regressão](03-TESTES-DE-REGRESSAO.md).

Na comparação de capturas, o menu mobile aberto e quatro prévias ficaram idênticos em pixels. Header desktop, dropdown, catálogo inicial e as outras duas prévias diferiram em até 0,0012% dos pixels. Os pares do toque, da busca, do Contato em inglês e da 404 em inglês mostram as mudanças funcionais esperadas. [Comparação visual](data/visual-comparison.json)

O trabalho foi entregue localmente. A [lista de arquivos](08-ARQUIVOS-ALTERADOS.md), o [backlog atualizado](07-BACKLOG-ATUALIZADO.md) e as [pendências](09-PENDENCIAS-E-PROXIMA-FASE.md) permitem revisar o recorte antes de autorizar a próxima etapa.
