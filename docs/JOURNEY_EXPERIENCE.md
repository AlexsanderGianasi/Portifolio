# Minha trajetória — experiência cinematográfica

A página em português fica em `/sobre/trajetoria/` e a versão em inglês em `/en/about/journey/`. A página começa em **Curiosidade**, o primeiro dos dez capítulos bilíngues de `src/journey-content.ts`. O Vite inclui o texto no HTML estático. Links antigos com `#abertura` levam ao início do primeiro capítulo.

Um gesto de rolagem inicia uma transição de cerca de dois segundos. O palco fica fixo abaixo do header e a câmera em X, Y e Z, as imagens em perspectiva e a revelação por palavra seguem a mesma linha do tempo. O índice permite ir diretamente a qualquer capítulo. No último capítulo, a rolagem volta ao fluxo do documento em direção ao rodapé. Os capítulos têm URLs compartilháveis, como `/sobre/trajetoria/#minecraft`.

Em telas compactas compatíveis, o capítulo usa rolagem interna. Um deslize que começa no limite de leitura pode mudar de capítulo. **Modo leitura** restaura o fluxo vertical do documento e salva a escolha no navegador. Telas com pouco espaço, JavaScript desabilitado e movimento reduzido usam esse fluxo convencional.

A página reaproveita o header, o footer, os tokens, os links de projetos e os controles de idioma e tema do portfólio. O capítulo HS Imãs inclui a captura real do cadastro e links para o site e as duas perspectivas.

- [Câmera, progresso e transições](JOURNEY_MOTION_SYSTEM.md)
- [Ilustrações e preparação das imagens](JOURNEY_ASSETS.md)
