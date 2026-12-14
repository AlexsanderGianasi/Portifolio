# Movimento

## Camadas e controles

- **Movimento essencial.** Cor, foco, navegação, retorno do formulário e microinterações curtas. A rolagem, o histórico e o comportamento das âncoras usam o navegador.
- **Movimento de apoio.** Revelação progressiva, luz localizada e inclinação em cards. Os filtros usam View Transitions quando disponíveis e atualizam os resultados diretamente quando a API está indisponível ou o movimento reduzido está ativo.
- **Movimento de destaque.** A primeira visita à Home tem uma entrada escalonada. O hero combina parallax, composição em camadas e órbita SVG. Sobre, capas de estudos de caso, campanhas e CTA usam intensidades menores.

`src/motion.css` concentra os tokens e as animações. `src/motion.ts` sincroniza progresso, seção ativa, posição das composições e visibilidade. `src/pointer-motion.ts` aplica variáveis CSS com um listener delegado e encerra a atualização quando os valores estabilizam. Os modos `hero`, `tilt`, `spotlight` e `magnetic` são ativados pelo atributo `data-motion-pointer`. Os efeitos de ponteiro só são aplicados a mouse preciso em telas a partir de 64 rem.

O LogoLoop, adaptado do React Bits em `src/logo-loop.tsx`, percorre duas cópias da lista em velocidade constante. A faixa aceita arrasto, gesto horizontal e navegação pelas setas do teclado. Ela pausa no hover, no foco de teclado, fora da tela e com a aba em segundo plano. Espaço ou um toque na faixa alterna a pausa manual. Com movimento reduzido, a lista fica estática e permite rolagem horizontal. Outros ciclos decorativos também pausam fora da área visível. A detecção de visibilidade usa Intersection Observer e o conteúdo começa visível antes da inicialização.

A configuração opcional `atmosphere` de cada campanha permite escolher luz violeta, lavanda ou azul. A animação de borda dos planos usa o destaque já cadastrado, sem alterar valores, condições ou disponibilidade.

## Revelação vinculada à rolagem

`src/scroll-reveal.ts` calcula a intensidade de cada elemento pela distância entre suas bordas e a área útil da viewport. A curva é reversível. O `IntersectionObserver` acompanha apenas a vizinhança da tela. A atualização compartilha o quadro de animação de `src/motion.ts`, com leituras de geometria antes das escritas visuais.

Os elementos aderem pelo atributo `data-scroll-reveal`. Os modos `quiet`, `hero`, `cta` e `footer` ajustam a intensidade. `data-reveal-stagger` amplia em 20 px a faixa de transição a cada posição, até 60 px. A faixa base corresponde a 29% da área útil, entre 125 e 280 px. Cards e CTAs passam levemente da posição de repouso antes de assentar. O rebote acompanha a rolagem em ambos os sentidos.

| Tela | Desfoque máximo do título | Deslocamento inferior / superior | Contração máxima |
| --- | --- | --- | --- |
| Desktop | 4 px | 74 / 52 px | 7,5% |
| Tablet | 3,5 px | 56 / 38 px | 7,5% |
| Mobile | 1,8 px | 42 / 30 px | 4,5% |

Os títulos no modo suave e na abertura recebem 54% do desfoque máximo. Cards e imagens usam opacidade e propriedades individuais de transformação para reduzir o custo de rasterização e preservar a inclinação ao passar o mouse. O foco restaura imediatamente a aparência do bloco. A abertura fica nítida ao voltar ao topo e o rodapé chega a 100% de opacidade no fim da página. Com movimento reduzido ou sem JavaScript, o conteúdo permanece visível em sua posição normal.

Na Home, o efeito abrange a abertura, os projetos e seus filtros, Sobre, habilidades, serviços em destaque, indicadores, CTA e rodapé. Ele também está presente nas páginas de Sobre, projetos, serviços, planos, detalhes e contato. O formulário e os seletores de navegação continuam com seus estilos de interação.

`src/smooth-wheel.ts` amortece os passos maiores da roda em dispositivos com ponteiro preciso. Gestos de toque, deltas finos, rolagem interna e controles mantêm o comportamento nativo. Inverter a roda descarta o destino anterior, e teclado, navegação e movimento reduzido interrompem a interpolação.

### Medição de desempenho

Em uma amostra local no Edge headless, a Home foi percorrida para baixo e para cima por 180 quadros, com viewport de 1.440 × 900. A mediana do intervalo entre quadros foi de 13,3 ms antes e depois. O percentil 95 passou de 13,5 ms para 26,7 ms. O protótipo que desfocava cards inteiros atingiu 80 ms no mesmo percentil. Nenhuma tarefa longa foi registrada na versão final. Os números descrevem essa execução local e variam com o dispositivo.

Com o rebote e a faixa de revelação ampliada, a mesma amostra registrou mediana de 13,4 ms e percentil 95 de 40 ms, sem tarefas longas. O roteiro usa rolagem programática e mede a revelação, independentemente do amortecimento da roda.

### Validação histórica

`pnpm lint`, `pnpm build` e os 13 testes Playwright no canal Edge passaram, incluindo o rebote dos cards, a interpolação da roda e o movimento reduzido. A checagem adicional no navegador cobriu desktop, tablet e mobile, temas claro e escuro, português e inglês, páginas secundárias, inversão de rolagem, redimensionamento, chegada ao rodapé e carregamento sem JavaScript.

## Contratos por efeito

| Efeito | Tempo e gatilho | Interrupção e limpeza |
|---|---|---|
| Entrada da Home | Entrada inicial por sessão, texto escalonado com `--stagger` | Navegação com âncora preserva o conteúdo estático. Movimento reduzido desativa as transições decorativas |
| Reveal e parallax | Curva vinculada à posição de rolagem e estilos por região | RAF e observadores ligados ao shell. Resize invalida a geometria. Saída da viewport, visibilidade e preferência reduzem trabalho decorativo |
| Flip e expansão | Flip em CSS. Expansão WAAPI de 420 ms em Projetos e 1.200 ms em Serviços, com curva `windowEase`. Há fade curto quando o card está fora da viewport | O controlador do diálogo cancela animações, remove a cópia inerte e devolve foco. As durações e os detalhes de cada diálogo permanecem próprios |
| Mascote e LogoLoop | Olhos em CSS, reação ao ponteiro em RAF e faixa em Web Animations | Observação por visibilidade, preferência, foco e interação. Em resize, CSS reposiciona o mascote e o observador atualiza a reação |
| Trajetória | Câmera com transições de aproximadamente dois segundos. Gesto, teclado, índice e histórico usam o mesmo controlador | Modo leitura, resize e inversão preservam estado dos capítulos. Iluminação WebGL tem fallback CSS e cancela RAF quando invisível. O teste de visibilidade real da 11.3.1 permaneceu pendente |
| Loaders | O shell encerra a abertura ao hidratar e mantém 800 ms de efeito em recarga | Foco de teclado evita ocultação da tela. A Bella Massa tem loader próprio do export e do script auxiliar |

[Expansão compartilhada](../src/window-motion.ts) · [Controlador cinematográfico](../src/journey-stage.ts) · [Evidências de movimento e visibilidade](audits/portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md)
