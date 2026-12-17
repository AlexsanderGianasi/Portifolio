# Interface e experiência

A Home em 1440 × 900 move o foco visual do nome e cargo para os dois CTAs e o retrato. Os ícones sociais ficam juntos e o currículo está no header. A hierarquia se mantém no mobile com menos largura. O catálogo EN a 390 px mostra filtros, busca e ordenação antes dos cards, o que ajuda localização e posterga a evidência de projeto até a parte baixa da primeira tela. Serviços usa superfícies de vidro e um CTA primário coerente com a Home. [Home desktop](evidence/screenshots/page-0-0-1440.png) · [Catálogo mobile EN](evidence/screenshots/page-3-1-390.png)

O conflito objetivo aparece quando a escala raiz dobra no ensaio a 640 px. O logotipo toca o seletor de tema e Projetos e Habilidades passam a permitir rolagem horizontal. A paleta e os gradientes são deliberados. O detector Impeccable sinalizou fontes de gradiente e animação elástica como padrões de estilo. A avaliação conserva a distinção entre esse alerta e contraste, sobreposição ou perda de controle medidos. [Ampliação de texto](data/text-resize.json) · [Captura de Projetos](evidence/screenshots/text-resize-projetos.png) · [Detector](data/impeccable.json)

AUD-UI-001 continua parcialmente tratado. O foco e a cor seguem os tokens, enquanto cada superfície mantém seus próprios parâmetros de vidro e densidade. A hierarquia de serviços e projetos compartilha padrões sem apagar a diferença de propósito entre a vitrine de preços e os cases. [Design System](../../DESIGN_SYSTEM.md)

## Avaliação complementar Impeccable

A implementação passou no critério de coerência visual. Os tokens, a navegação e a hierarquia expressam o portfólio de maneira consistente. O detector marcou quatro usos de gradiente, três regras do movimento de carregamento e a faixa lateral decorativa do catálogo. A inspeção documentou esses alertas de estilo, o conflito de escala, o orçamento de runtime e as lacunas de contraste por verificar. [Detector](data/impeccable.json) · [Acessibilidade](12-ACESSIBILIDADE.md) · [Performance](11-PERFORMANCE.md)

| Dimensão | Nota | Limite principal |
| --- | ---: | --- |
| Acessibilidade | 3/4 | Rolagem e sobreposição sob texto ampliado. |
| Performance | 2/4 | Título tardio na Bella Massa e Lighthouse abaixo da meta. |
| Responsividade | 3/4 | Escala usual robusta, ampliação com quebra. |
| Temas | 3/4 | Temas e tokens consistentes, regras específicas por superfície. |
| Integridade | 3/4 | Componentes coerentes, com densidade e variantes de vidro dispersas. |
| **Total** | **14/20** | Avaliação complementar à rubrica histórica da 11.0. |
