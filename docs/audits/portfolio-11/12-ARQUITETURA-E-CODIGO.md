# Arquitetura e código

O build estático combina entradas React/Vite, SSR de HTML, hidratação e demos independentes. Rotas, projetos, traduções e preços têm configurações tipadas. A página de Contato e Serviços compartilham o mecanismo de envio. Os testes de importação verificaram catálogo privado, publicação idempotente, material sensível e build público sem dados privados.

| Eixo | Evidência e implicação |
|---|---|
| Acoplamento | App.tsx coordena header, catálogo, estudos de caso, CTA, renderização por rota e footer. A fronteira ampla produz JS/CSS comuns pesados. Uma divisão por família de página pode reduzir hidratação e transferência. |
| Componentes | O flip serve a projetos e serviços. As janelas têm durações, detalhes e layouts diferentes. As regressões de foco e movimento precisam ser testadas em ambas antes de compartilhar primitives. |
| Dados e URL | Tema e leitura usam localStorage. Filtros usam sessionStorage. Contexto de orçamento fica na URL e se perde na troca de idioma. |
| Fontes de verdade | Há aliases de Serviços e código legado de padaria ao lado da exportação ativa. O README chama /sobre/ de trajetória, apesar de existirem duas rotas. Documentar a fonte ativa ajuda quem retomar o projeto. |
| Dependências | Seis diretas de produção e 11 diretas de desenvolvimento na raiz. A exportação estática de Next.js tem cadeia de suprimento própria. O audit da raiz não cobre a origem dessa exportação. |
| Importação | Bella Massa aparece pronta e publicada, com 116 arquivos inventariados e zero marcados sensíveis. Os quatro testes usam fixtures. A origem privada ficou intacta. |

A arquitetura suporta novos itens por slug, dados e perspectivas. O catálogo foi medido com os três itens presentes. Fixtures verificam inclusão e colisão. Uma galeria pública muito maior, paginação e textos excepcionalmente longos ainda precisam de cenário próprio. [Git inicial](data/git-before.json) · [Importação](data/project-tests.txt) · [README](../../../README.md)
