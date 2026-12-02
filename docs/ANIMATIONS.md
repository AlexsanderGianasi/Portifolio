# Movimento

## Camadas e controles

- **Movimento essencial.** Cor, foco, navegação, retorno do formulário e microinterações curtas. A rolagem, o histórico e o comportamento das âncoras usam o navegador.
- **Movimento de apoio.** Revelação progressiva, luz localizada e inclinação em cards. Os filtros usam View Transitions quando disponíveis e atualizam os resultados diretamente quando a API está indisponível ou o movimento reduzido está ativo.
- **Movimento de destaque.** A primeira visita à Home tem uma entrada escalonada. O hero combina parallax, composição em camadas e órbita SVG. Sobre, capas de estudos de caso, campanhas e CTA usam intensidades menores.

`src/motion.css` concentra os tokens e as animações. `src/motion.ts` sincroniza progresso, seção ativa, posição das composições e visibilidade. `src/pointer-motion.ts` aplica variáveis CSS com um listener delegado e encerra a atualização quando os valores estabilizam. Os modos `hero`, `tilt`, `spotlight` e `magnetic` são ativados pelo atributo `data-motion-pointer`. Os efeitos de ponteiro só são aplicados a mouse preciso em telas a partir de 64 rem.

O LogoLoop, adaptado do React Bits em `src/logo-loop.tsx`, percorre duas cópias da lista em velocidade constante. A faixa aceita arrasto, gesto horizontal e navegação pelas setas do teclado. Ela pausa no hover, no foco, pelo botão dedicado, fora da tela e com a aba em segundo plano. Com movimento reduzido, a lista fica estática e permite rolagem horizontal. Outros ciclos decorativos também pausam fora da área visível. A detecção de visibilidade usa Intersection Observer e o conteúdo começa visível antes da inicialização.

A configuração opcional `atmosphere` de cada campanha permite escolher luz violeta, lavanda ou azul. A animação de borda dos planos usa o destaque já cadastrado, sem alterar valores, condições ou disponibilidade.
