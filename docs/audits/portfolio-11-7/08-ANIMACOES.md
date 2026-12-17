# Animações e ciclos

| Superfície | Comportamento e custo observado |
| --- | --- |
| Loader e Hero | A suíte cobre inicialização lenta e reload com tela de carregamento. O relato temporal da Bella Massa é independente do loader do portfólio. |
| Reveal, blur, parallax e LogoLoop | O lote de regressão cobre reveal em duas direções, pausa por teclado e toque e redução de movimento. Blur e outras camadas aparecem no diagnóstico gráfico simultaneamente. |
| Liquid Glass, hover, flip e expansão | A matriz conserva flip ao redimensionar, abertura progressiva e retorno de foco. Serviços e Projetos completaram 20 ciclos cada. |
| Modais, prévias e mascote | O mascote completou 20 ciclos alternando 390 e 1440 px. Prévias são exercitadas separadamente na série longa e na contenção de foco entre diálogos. |
| Tema, iluminação e WebGL | A troca de tema completou 20 ciclos. Cinemática e fallback de leitura são distintos. O ensaio de leitura com WebGL indisponível apresentou os dez títulos. |
| Trajetória | Os dez capítulos foram percorridos em 20 mudanças. A mediana de transição foi 2.003 ms, com 1.624–2.041 ms entre as marcas instrumentadas. Um ciclo incluiu redimensionamento. A suíte cobre inércia, gesto repetido, teclado, retorno e histórico. |

O tempo foi instrumentado pela presença do atributo de transição, com a variação esperada de scheduling. Em 50 ciclos de prévia, o heap foi de 2,5 MB a 44 MB antes da coleta e voltou a 4,58 MB após GC. Nas 50 navegações, foi de 2,55 MB a 107,9 MB antes da coleta e voltou a 3,13 MB. Ambos terminaram com zero iframe ativo e dez listeners a mais que no início. A série identifica crescimento transitório e retenção residual, com confiança limitada sobre progressão a longo prazo. A fluidez em GPU de aparelho real continua pendente. [Stress](data/stress.json) · [Heap](data/heap-analysis.json) · [Análise de composição](11-PERFORMANCE.md)
