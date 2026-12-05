# Movimento em Minha trajetória

`src/journey.tsx` monta a narrativa semântica, o índice, os marcadores e o palco. `src/journey-stage.ts` conecta o palco à posição do documento no quadro de atualização coordenado por `src/motion.ts`. `src/journey-progress.ts` atualiza o índice tanto no palco quanto na leitura vertical. Os estilos da experiência ficam em `src/journey.css`.

Cada marcador tem um deslocamento calculado pela soma dos pesos de rolagem dos capítulos anteriores. Dentro de cada intervalo, a composição começa estável, passa por uma transição interpolada entre 46% e 93% e chega à cena seguinte. O palco mantém até dois quadros visíveis por vez. Partes inativas ficam fora da ordem de foco. O título tem uma máscara de entrada e saída, e a ilustração usa deslocamento lateral, rotação, perspectiva, profundidade e desfoque durante a passagem.

A mesma posição produz a mesma composição narrativa ao subir ou descer. A velocidade da rolagem só adiciona uma expansão passageira às órbitas. O ponteiro afeta a arte e a atmosfera em dispositivos com mouse. O plano de texto mantém os links estáveis enquanto a pessoa interage.

Para acrescentar um capítulo, registre o texto bilíngue em `journeyChapters`, a ilustração em `journeyScenes` quando houver e o comportamento em `sceneMotion`. `length` define o peso da distância de leitura, `hue` a luz, `depth` o deslocamento em Z, `drift` o movimento lateral e `artLeft` o lado da ilustração no palco. As cenas têm valores padrão. `motionQuery` e a media query correspondente em `journey.css` devem usar os mesmos limites.

A implementação utiliza React, TypeScript e CSS do projeto. Posicionamento sticky e perspectiva CSS preservam o build estático. O controlador remove seus listeners junto com o efeito da rota.
