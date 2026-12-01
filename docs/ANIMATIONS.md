# Movimento

O CSS usa rolagem nativa, entrada escalonada no hero, transições dos cards e feedback de foco. `src/design-tokens.css` centraliza as durações e a curva de aceleração. O hook em `src/motion.ts` atualiza o progresso e o parallax do hero em um único frame e revela cada seção no máximo uma vez.

O carrossel percorre duas cópias da mesma lista a velocidade constante. Ele pausa no hover, no foco ou pelo botão dedicado. Com movimento reduzido, a lista fica estática e permite rolagem horizontal.
