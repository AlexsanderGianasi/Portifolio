# Design System

A tipografia, o violeta, o contorno de foco e a hierarquia de superfícies dão unidade ao portfólio. A Trajetória mantém iluminação e arte por capítulo. Projetos e Serviços usam Liquid Glass e Contato tem superfícies próprias. As demos têm design e CSS independentes.

## Tokens e cascata

| Família | Exemplos | Uso |
|---|---|---|
| Cor de superfície | `--bg`, `--surface`, `--panel`, `--raised`, `--line` | Fundo, painéis, estado elevado e separadores |
| Texto e interação | `--text`, `--muted`, `--accent`, `--accent-fill`, `--accent-ink` | Hierarquia, foco, ações e contraste do texto sobre preenchimento |
| Tipografia | `--heading`, `--body` | Plus Jakarta Sans e Inter variáveis, servidas localmente |
| Geometria e foco | `--radius`, `--gutter`, `--space`, `--focus-ring-width` | Grade fluida, cartões e largura comum do contorno. Offset e cor podem ser definidos pela superfície |
| Elevação | `--shadow-overlay`, `--gradient-ink`, `--gradient-button` | Sobreposição, destaque editorial e CTA |
| Motion | `--duration-ui` 180 ms, `--duration-reveal` 480 ms, `--ease`, `--stagger` | Mudanças de estado e reveal. Câmera, drawers e flip têm relógios próprios |

O tema claro é a base de `:root`. As propriedades semânticas variam em `:root[data-theme='dark']`. Os valores específicos de glass, caso, contato e jornada são locais às superfícies. CSS-base e premium entram antes de folhas de movimento e das funcionalidades. CSS de Habilidades e Contato é vinculado à tela e aparece no HTML pré-renderizado por meio do manifesto. [Tokens](../src/design-tokens.css) · [Ordem no ponto de entrada](../src/main.tsx)

As media queries de 48 rem, 57 rem, 68 rem e 86 rem atendem a decisões diferentes. O header abre em formato desktop a partir de 57 rem e o mascote ganha posição flutuante acima do limite de 86 rem. A Trajetória considera também a altura. Use o breakpoint do componente e confira as duas bordas antes de criar outro. Camadas globais de header e loader usam a escala existente. Diálogos nativos e popovers usam a top layer do navegador. [Header](../src/styles.css) · [Mascote](../src/portfolio-mascot.css) · [Trajetória](../src/journey.css)

## Catálogo de componentes

| Padrão | Exemplo de uso | Estados, acessibilidade e adaptação |
|---|---|---|
| Ação e link | `<a className="button button-primary" href={href}>` para navegação. `<button type="button">` para comando | Hover, foco e ativo usam tokens. Botões só com ícone recebem nome acessível. Glass usa a cor de foco da superfície e mantém o contorno comum |
| Badge | Disponibilidade do hero e categoria de card | Texto comunica o estado. A cor e a órbita são reforços decorativos |
| Header e menu | `Header` em `site-shell.tsx` | `aria-current`, `aria-expanded`, navegação por teclado, foco inicial e retorno pelo Escape. Há tratamento próprio para toque e paisagem |
| Card com flip | `GlassFlipCard` em `project-showcase.tsx` | Duas faces, acionamento manual, estados `inert` e foco. Arte, CTAs e tints por tipo ficam no catálogo que usa a primitiva |
| Expansão e prévia | Diálogos de projeto, galeria, iframe e serviço | `dialog` e Escape, título associado, restauração de foco. Animação usa `window-motion.ts` para expansão compartilhada. A prévia monta o iframe sob demanda |
| Formulário | `IntentForm` em `contact-page.tsx` | Labels, required, estados de envio, erro e sucesso. O preenchimento por intenção respeita URL e tradução |
| Mascote | `PortfolioMascotLauncher` e painel nativo | Posição compacta ou flutuante, olhos decorativos, nome acessível, foco no fechamento. Movimento decorativo segue mídia e visibilidade |
| Feedback, vazio e erro | Contagem do catálogo, recuperação do 404 e status do formulário | Status anunciado e ações com texto. O 404 preserva o idioma e o skip link |
| Ícones | Lucide para interface e arquivos locais para marcas | Tamanho segue o contexto do componente, com `aria-hidden` quando acompanha rótulo suficiente |

A superfície de demonstração interna é este catálogo com referências à implementação. Os estados de interação também estão registrados nas capturas da 11.4. [Evidências](audits/portfolio-11-4/evidence/) · [Contratos de motion](ANIMATIONS.md)
