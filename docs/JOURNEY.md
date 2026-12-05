# Minha trajetória

A experiência cinematográfica atual está documentada em [JOURNEY_EXPERIENCE.md](JOURNEY_EXPERIENCE.md). As seções abaixo registram a versão anterior.

A página estática está em `/sobre/trajetoria/` e `/en/about/journey/`. O texto **Sobre** e a seta formam um único controle. O menu abre por clique, toque, teclado ou ao passar o mouse e oferece **Sobre mim** para a seção da Home e **Minha trajetória** para a página independente. A seção resumida recebeu apenas o novo destino de **Conheça minha trajetória**. As páginas anteriores em `/sobre/` e `/en/about/` continuam acessíveis.

## Conteúdo e edição

`src/journey-content.ts` centraliza a abertura, dez capítulos, etapas, horários e valores em português e inglês. A primeira pessoa segue os fatos informados no briefing e na biografia já existente. Não havia um documento narrativo separado entre os anexos localizados. A graduação está descrita como em andamento, o SaaS fica sem nome ou stack presumidos e o capítulo da HS Imãs reutiliza as informações já verificadas no cadastro.

## Composição e navegação

`src/journey.tsx` integra a abertura, o índice de capítulos e as composições de texto, imagens, citações, etapas e valores. No desktop, as ilustrações alternam de lado, começando à direita em **Curiosidade**. O índice fica na lateral e duas ilustrações acompanham parte da rolagem. No celular, o índice usa um seletor expansível e o texto de cada capítulo vem antes da ilustração, em uma coluna.

O progresso e o capítulo atual compartilham o quadro de atualização de movimento existente. A posição dos capítulos é armazenada até que o layout mude. A atualização dos indicadores evita renderizações do React durante a rolagem. Os efeitos de profundidade e revelação respeitam movimento reduzido. As âncoras usam a navegação nativa e os textos continuam disponíveis no HTML estático.

Com `SITE_URL` definida, o build gera canonical, idiomas alternativos, imagem Open Graph e sitemap. A página recebe dados estruturados de perfil e breadcrumb, reaproveitando a identidade do portfólio.

## Imagens

As ilustrações estão em WebP em `public/images/journey/`, com duas larguras para a capa e carregamento tardio das cenas abaixo da abertura.

O ImageGen foi usado para remover o fundo da capa e das cenas de curiosidade, estudos, rotina e paternidade. Os pedidos de edição preservaram os personagens e os objetos em primeiro plano. Os recortes foram otimizados em WebP com canal alfa. A cena de **Aprender, construir e evoluir** conserva o fundo original.

**Curiosidade** usa a ilustração do primeiro contato com um computador antigo. **Minecraft** usa a ilustração do computador com elementos do jogo.

O capítulo do primeiro projeto usa a ilustração da HS Imãs fornecida pelo proprietário, otimizada com a transparência original. A página de detalhes do projeto mantém a captura real. A seção de IA e o encerramento usam as composições já existentes.

## Validação

- Passaram lint, typecheck, build, quatro testes de importação e 18 testes Playwright no Edge.
- O navegador confirmou navegação por teclado, Escape, clique fora, toque, ambos os idiomas, temas claro e escuro, capítulos por URL, progresso nos dois sentidos, parallax por mouse, posicionamento sticky, movimento reduzido e leitura sem JavaScript. A checagem de largura cobriu 390, 915, 1.024, 1.200 e 1.440 px.
- O build com um `SITE_URL` de teste em subdiretório confirmou os metadados e o sitemap das duas versões.
- Em uma medição local no Edge headless a 1.440 × 900, 140 quadros durante a ida e volta em um trecho de 3.500 px tiveram mediana de 13,3 ms e percentil 95 de 13,5 ms entre quadros, com zero tarefas longas registradas. A medição é específica desse ambiente.
- Foram gravadas uma navegação em vídeo e capturas da abertura em desktop e mobile e do capítulo sobre paternidade.
