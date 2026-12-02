# Motion design 3.0

## Diagnóstico e decisões

O portfólio já tinha rolagem nativa, um observador de entrada, carrossel em CSS e parallax básico. O ponteiro atualizava a posição da Hero sem interpolação e os efeitos ambientais não compartilhavam um controle de visibilidade.

A entrada da Home é o momento principal. Ela apresenta nome, posicionamento e ações em sequência curta na primeira visita da sessão. O personagem preserva a composição original, com movimento em camadas, órbita SVG, luz ambiente e pulsação discreta no indicador de disponibilidade.

O restante do site usa movimentos menores ligados a ações. O cursor ilumina e inclina cards específicos, o conteúdo dos botões acompanha o ponteiro dentro de uma área clicável estável e os indicadores acompanham a navegação e os filtros. View Transitions é uma melhoria progressiva para páginas e resultados. A rolagem permanece sob controle do navegador.

## Implementação

| Área | Arquivos |
| --- | --- |
| Tokens, efeitos, entradas e transições | `src/motion.css` (novo), `src/premium.css`, `src/main.tsx` |
| Visibilidade, parallax, navegação e filtros | `src/motion.ts`, `src/pointer-motion.ts` (novo), `src/motion-interactions.ts` (novo) |
| Hero, cards, estudos de caso, serviços, planos e CTA | `src/App.tsx`, `src/home-sections.tsx`, `src/campaigns.tsx` |
| Formulário | `src/interactive.tsx` |
| Regressões | `tests/portfolio.spec.mjs` |

O componente `MagneticLink` mantém o efeito na camada de conteúdo do link. O hook `useMotionMarker` posiciona os indicadores de navegação e filtros. O controlador delegado de ponteiro usa variáveis CSS e atualiza apenas o alvo sob o mouse. Um observador compartilhado acompanha entradas e suspende ciclos decorativos fora da tela. A implementação usa a stack existente e as APIs nativas do navegador.

## Escopo comercial e compatibilidade

Os valores e as condições comerciais foram preservados. Não havia campanha ativa nem cobrança anual cadastrada. Os efeitos de campanha estão configuráveis no campo `atmosphere`. Galerias mantêm a navegação atual e a ampliação visual no desktop.

Telas estreitas e dispositivos touch recebem efeitos de entrada e feedback funcional. A preferência por movimento reduzido desativa parallax, inclinação, magnetismo, loops e transições entre páginas. O carrossel vira uma lista com rolagem horizontal. Navegadores sem View Transitions atualizam filtros e páginas normalmente.

## Verificação

O build, TypeScript, ESLint e os oito testes Playwright passaram. Os testes cobrem teclado, preferência de movimento, pausa fora da viewport, filtros, idiomas, temas, navegação e formulário interceptado. No Edge, foram conferidas nove dimensões, nos dois idiomas e temas. O Axe não apontou violações automatizadas nas rotas auditadas. A navegação mobile e a lista de tecnologias permaneceram acessíveis com JavaScript desativado. Um teste de navegação confirmou que o Edge aplicou a transição entre páginas e a suprimiu com movimento reduzido.

| Métrica em simulação móvel no Lighthouse | Antes | Depois |
| --- | ---: | ---: |
| Desempenho | 96 | 92 |
| Acessibilidade, boas práticas e SEO | 100 | 100 |
| LCP | 2,54 s | 2,70 s |
| CLS | 0,0003 | 0 |
| TBT | 133 ms | 223 ms |

O desempenho de laboratório caiu nesta medição. Uma amostra de 70 intervalos de quadro durante a captura desktop teve mediana de 13,3 ms e percentil 95 de 13,4 ms. A amostra descreve a sessão local do Edge e não caracteriza a taxa de quadros em aparelhos reais. INP de campo ainda requer dados de visitas reais.

A gravação registra o parallax da Hero, a rolagem pelo indicador, a inclinação de um card, a filtragem e a abertura do estudo de caso do OdontoFlow.
