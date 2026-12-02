# Refinamento do portfólio

## Diagnóstico

Na captura de 1878 × 921, o bloco de projetos começava a 626 px do topo. A regra de navegação também permitia que “Início” continuasse ativo junto de outra seção. Os estudos de caso já mostravam contexto, desafio e solução, mas descreviam pouco a participação de Alex e as escolhas de implementação. O formulário recebia dados de contato e mensagem, sem identificar o tipo de solicitação ou sua origem.

## Implementação

- A primeira tela desktop usa a altura útil da viewport, desconta a altura medida do cabeçalho e posiciona a faixa de tecnologias na base. O botão “Explore meu trabalho” leva diretamente aos projetos. Em telas estreitas, a apresentação cresce com o conteúdo.
- A Home preserva a marca, as duas ilustrações, os temas e os três projetos cadastrados. O catálogo comercial ganhou quatro atalhos na Home. Serviços consultivos são identificados como “Sob consulta”.
- A navegação usa um único estado de seção, calculado a partir da posição da rolagem e da altura do cabeçalho. O parallax usa um único quadro por atualização e respeita movimento reduzido e dispositivos sem ponteiro fino.
- Os estudos de caso descrevem contribuição, decisões de design, decisões técnicas e funcionalidades verificáveis. Projetos comerciais oferecem um caminho para orçamento.
- O formulário aceita assunto e motivo de contato. Links de projetos, serviços e planos podem preencher esses campos com `reason=quote` e `subject` na URL. O envio continua dependendo de uma ação explícita.

## Arquivos

| Área | Arquivos |
| --- | --- |
| Home e layout | `src/App.tsx`, `src/home-content.ts`, `src/home-sections.tsx`, `src/premium.css` |
| Tokens, navegação e movimento | `src/design-tokens.css`, `src/styles.css`, `src/motion.ts` |
| Estudos de caso | `src/portfolio-projects.ts` |
| Contato | `src/contact-intent.ts` (novo), `src/interactive.tsx` |
| Testes | `tests/portfolio.spec.mjs` |

## Validação

O lint, a checagem TypeScript, o build e seis testes Playwright passaram. As nove dimensões do briefing foram verificadas nos temas claro e escuro, em português e inglês. O Axe não apontou violações automatizadas na Home, Home em inglês, catálogo, estudo de caso, serviços e contato nos dois temas. Também foram verificados o redimensionamento com a página aberta, a pausa e retomada do carrossel e a disponibilidade do PDF do currículo.

Na Home escura de 1878 × 921, o carrossel termina a 921 px. Os projetos começam a 953 px. A comparação visual foi feita com capturas anteriores e posteriores à implementação.

O Lighthouse móvel em ambiente local registrou 89 em desempenho e 100 em acessibilidade, boas práticas e SEO. O LCP foi de 2,76 s, o CLS de 0,0002 e o TBT de 335 ms. Desempenho e LCP ficaram fora das metas do briefing. Os próximos pontos de medição são o custo da hidratação inicial e o carregamento de fontes no ambiente publicado.

## Limites

Os testes do formulário interceptaram o EmailJS, verificaram os estados de sucesso e erro e conferiram o assunto enviado. A entrega real de e-mails requer uma validação autorizada no ambiente publicado. Não há campanha ativa cadastrada. Os estudos de caso usam somente informações disponíveis. Resultados comerciais e INP de campo dependem de dados reais.
