# Comparação com a auditoria 11.0

A nota usa os mesmos 25 critérios e agrupa médias aritméticas pelos pesos da 11.0. As notas individuais são uma avaliação qualitativa sustentada pelo candidato e incluem descontos por falhas e limites de validação. As médias apresentadas na tabela foram arredondadas depois da ponderação. [Rubrica original](../portfolio-11/20-PRONTIDAO-PARA-PRODUCAO.md) · [Critérios, descontos e confiança por nota](data/scores.json)

| Dimensão | Peso | 11.0 | 11.7 |
| --- | ---: | ---: | ---: |
| Produto | 35% | 7,95 | 8,35 |
| Técnica | 40% | 7,43 | 8,16 |
| Dispositivos e aparência | 15% | 7,90 | 8,50 |
| Audiências | 10% | 8,00 | 8,50 |
| **Geral** | **100%** | **7,74** | **8,31** |

| Recorte pedido | 11.0 | 11.7 | Variação | Base da avaliação atual |
| --- | ---: | ---: | ---: | --- |
| Desktop | 8,50 | 8,80 | +0,30 | Identidade, exploração e inspeção de layouts. O cabeçalho sob escala ampliada e a densidade de algumas telas limitam a nota. |
| Mobile | 7,00 | 8,30 | +1,30 | Toque e paisagem reproduzidos em emulação, inclusive WebKit. Restam a ampliação de texto e a validação física. |
| Animações | 7,50 | 8,00 | +0,50 | Redução de movimento, estabilidade de gestos e repetição verificadas. Persistem picos de runtime e conclusão visual tardia da demo. |
| Técnica | 7,43 | 8,16 | +0,73 | Rebuild, cobertura de fluxo e regras de release deram evidência nova. Descontos por performance, acessibilidade e infraestrutura pendente. |
| Comercial | 8,00 | 8,50 | +0,50 | 11 ofertas e três planos com escopo e jornada de orçamento. Preenchimento em vão no modo indisponível e entrega real sem confirmação. |
| Recrutamento | 8,00 | 8,50 | +0,50 | Currículo, tecnologias, casos e caminhos para código. Autoria granular e alegações do PDF seguem dependentes do proprietário. |
| **Geral** | **7,74** | **8,31** | **+0,57** | Soma ponderada com critérios históricos. |

A 11.0 identificou problemas de navegação WebKit, foco, filtros, rolagem horizontal padrão e configuração de publicação. Os cenários correspondentes passaram no candidato dentro do ambiente registrado. A falha de ampliação foi descoberta na 11.7. O histórico de runtime é comparado por protocolo na seção própria. O avanço local tem evidência de regressão e de reprodução do artefato. A confiança sobre hardware de usuário, operação do host e entrega continua limitada. [Estado dos registros](18-REGRESSAO-HISTORICA.md) · [Performance](11-PERFORMANCE.md) · [Pendências](22-PENDENCIAS-EXTERNAS.md)
