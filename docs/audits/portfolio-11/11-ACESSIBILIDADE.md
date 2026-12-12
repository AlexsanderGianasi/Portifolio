# Acessibilidade

Meta WCAG 2.2 AA. Foram executadas **39 análises axe** em páginas principais, demos, dois temas, PT/EN e diálogos. Sete continham pelo menos um achado. Houve 38 entradas de verificação incompleta agregadas, normalmente dependentes de inspeção visual ou semântica. Os resultados cobrem os estados e regras executados. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Dados axe](data/axe.json)

| Achado | Resultado |
|---|---|
| label-content-name-mismatch | Os três diálogos de projeto mostram “Interagir” no acionador de prévia mobile. O nome começa em “Testar versão mobile” e não inclui o texto visível. Afeta WCAG 2.5.3 e comando por voz. |
| heading-order | O catálogo alterna de h1 a h3 nos títulos dos cards sem h2 de coleção. Recomendação semântica do axe. |
| region | O skip link da página de erro fica fora dos landmarks. A navegação real revelou também troca de documento ao acioná-lo em URL desconhecida. |

Nas páginas principais, skip link chega ao main. As demos foram medidas separadamente. Teclado e suíte cobriram Escape, retorno de foco, abas, primeira opção de menu, faces ocultas com inert e aria-hidden e setas no formulário. O botão da face ativa recebe foco ao girar. Os cards de serviços verificados têm botões de pelo menos 44 px, uma meta de conforto distinta das exceções de WCAG 2.5.8.

Contraste não teve violação automática nos scans selecionados. Gradientes, contornos, hover e imagens exigem confirmação manual. Reflow equivalente a zoom registrou excesso em parte das larguras de Habilidades. Pinça, zoom nativo, NVDA, VoiceOver e contraste elevado em hardware permanecem pendentes.
