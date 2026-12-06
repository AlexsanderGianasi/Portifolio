# Movimento em Minha trajetória

## Navegação na versão 6.2

Na versão 6.1, a distância rolada determinava cada quadro. Na 6.2, a roda, o deslize, o teclado e os controles da página iniciam uma passagem temporizada. O palco mantém a mesma projeção em profundidade e a revelação por palavra. O controlador usa o quadro de animação existente e mede o tempo desde o início da passagem.

`src/journey-gestures.ts` agrupa eventos consecutivos da roda por pausas e variações de delta. Um grupo consumido permanece bloqueado durante e após a passagem até um novo gesto. O sistema descarta entradas residuais em vez de enfileirar capítulos. No palco compacto, a rolagem interna tem prioridade e um deslize iniciado no limite da leitura pode mudar de capítulo.

## Câmera e capítulos

`src/journey.tsx` monta a narrativa semântica, o índice, a trilha e os planos decorativos. `src/journey-stage.ts` usa a posição real da rolagem no quadro de atualização coordenado por `src/motion.ts`. `src/journey-progress.ts` atualiza o índice no palco e no fluxo vertical.

`sceneMotion` em `src/journey-content.ts` define a posição lateral e vertical de cada parada, a distância em Z até a próxima e o lado da arte. O campo opcional `duration` vale nos dois sentidos para passagens cuja parada mais avançada é a configurada. `journeyMotion` em `src/journey-spatial.ts` centraliza a duração padrão de 2.000 ms e as fases sobrepostas de câmera, imagens e texto.

A projeção CSS determina a escala aparente. A arte anterior avança e sai pela lateral enquanto a próxima chega de um plano distante. O desfoque da imagem depende da distância ao foco. Passagens inversas percorrem a mesma curva em ordem contrária. Saltos pelo índice ligam diretamente os dois capítulos envolvidos. Um novo clique no índice durante a passagem pode abrir imediatamente o destino, e o modo leitura interrompe a reprodução.

O ambiente projeta duas órbitas e dois planos de partículas com distâncias diferentes sobre o fundo fixo do tema. As partículas respondem à velocidade da passagem. O ponteiro move a arte e os elementos decorativos em intensidades distintas, com os controles em posição estável.

## Texto e acessibilidade

`JourneyReveal` preserva as palavras reais em HTML, seus espaços e a hierarquia dos títulos. Os títulos, o subtítulo da abertura e as citações usam opacidade, máscara, deslocamento e desfoque por palavra. Os parágrafos são animados por bloco. A linha do tempo controla a desmontagem e a reconstrução. As cenas em movimento ficam fora da ordem de foco, e o índice aponta o destino e anuncia o capítulo ao estabilizar.

O índice adiciona uma entrada ao histórico. Os gestos atualizam o fragmento atual para permitir recarregar e compartilhar o capítulo. Links diretos e o histórico restauram a cena estável. O fluxo de leitura é o fallback para JavaScript desabilitado, movimento reduzido e janelas menores que 320 × 544 px com fonte padrão.

## Calibração local

Abra `/sobre/trajetoria/?journey-debug` no servidor de desenvolvimento com uma viewport compatível. O painel permite escolher uma passagem e inspecionar 0%, 25%, 50%, 75% ou 100%. Ele mostra progresso, câmera, distância focal, profundidade, desfoque, estado dos textos e das imagens. O build público exclui o painel.

Para calibrar a duração e o percurso, ajuste `sceneMotion` em `src/journey-content.ts`. Para ajustar as fases, a profundidade de campo ou o deslocamento lateral, use `src/journey-spatial.ts`. As máscaras e a distribuição por palavra ficam em `src/journey.css` e `src/journey-reveal.tsx`.
