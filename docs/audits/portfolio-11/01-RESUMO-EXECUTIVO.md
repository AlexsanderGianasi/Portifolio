# Resumo executivo

**READY WITH MAJOR IMPROVEMENTS · 7,74/10.** Há condições para demonstração local e revisão. A divulgação profissional deve aguardar correção dos três achados de prioridade alta e validação no ambiente final.

- **O maior problema está no menu móvel.** O WebKit emulado como iPhone fecha o menu antes de abrir Contato, Serviços ou Contact. Na mesma renderização, o rodapé e o teclado continuam funcionando. É o primeiro problema a corrigir.
- **A prova comercial e profissional já existe.** HS Imãs é um caso real com site e código públicos. As demos são identificadas. Contato distingue orçamento, vaga e outros assuntos. Preço de card e detalhe coincidiu nas 22 comparações PT/EN.
- **Tablet e rede lenta revelaram defeitos.** Habilidades permite até 11 px de rolagem horizontal. Em larguras específicas, o mascote cobre controles. No laboratório móvel, Projetos passou de 3 s e Bella Massa de 5 s em LCP frio. Trajetória e Serviços ficaram abaixo de 90 em Performance Lighthouse.
- **O acesso exige revisão específica.** O rótulo visível “Interagir” não integra o nome acessível da prévia mobile nos três diálogos de projetos. Busca sem acento perde HS Imãs. Troca de idioma perde o contexto de orçamento.

| Dimensão prioritária | Nota |
|---|---:|
| Desktop | 8,5 |
| Mobile | 7,0 |
| Animações | 7,5 |
| Técnica | 7,43 |
| Comercial | 8,0 |
| Recrutamento | 8,0 |

**Cobertura.** 56 arquivos HTML encontrados e testados, além de dois endereços de erro. 26 dimensões obrigatórias, 2.048 medições com faixas e reflow, 47 testes de navegador, quatro de importação, 39 análises axe e seis relatórios Lighthouse. [Relatório completo](03-RELATORIO-COMPLETO.md)

**Backlog.** P0 0 · P1 3 · P2 7 · P3 2 · P4 3. Zero achados críticos no escopo auditado não confirma ausência de problemas no ambiente final. O host, os cabeçalhos, a entrega real por EmailJS e aparelhos físicos permanecem como critérios de aceite. [Backlog](18-BACKLOG-DE-PROBLEMAS.md) · [Plano](19-PLANO-DE-CORRECOES.md)
