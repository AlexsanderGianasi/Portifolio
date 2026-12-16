# Portfólio 11.4 · Qualidade técnica

Auditoria local iniciada em 13 de dezembro de 2026 e retomada em 14 de dezembro para o reteste entre navegadores. A referência foi o workspace em `fa8b1ca` com as alterações locais das etapas anteriores. O inventário inicial incluiu testes, bundles, Git, capturas e hashes dos originais. [Git inicial](data/git-before.txt) · [11.0 e 11.1](../RELATORIO-CONSOLIDADO-PORTFOLIO-11.md) · [11.2](../portfolio-11-2/00-LEIA-ME.md) · [11.3](../portfolio-11-3/RELATORIO-CONSOLIDADO-11-3.md) · [11.3.1](../portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md)

## Avaliação técnica

**1** indica fluxo essencial incorreto ou bloqueado. **2** indica fluxo funcional com fontes ambíguas, fronteiras frágeis ou diagnóstico implícito. **3** indica fonte ou fronteira nomeada, documentação reproduzível e validação local. **4** exige também testes automatizados de casos válidos, inválidos e de evolução no recorte avaliado. O critério é o mesmo antes e depois.

| Categoria | Antes | Depois | Evidência |
|---|---:|---:|---|
| Arquitetura | 2 | 3 | Shell identificável, mapa de rotas e demos, sem ciclo estático detectado |
| Organização | 2 | 3 | Fronteiras de navegação e expansão em módulos próprios, organização plana preservada |
| Componentização | 2 | 3 | Serviços usa o motor de expansão diretamente. Diálogos mantêm hierarquia e foco próprios |
| TypeScript | 3 | 3 | Dois checks adicionais, contratos mais precisos e flags amplas avaliadas |
| React | 3 | 3 | Estado local e URL preservados. Restauração de sessão ganhou uma fronteira validada |
| CSS | 2 | 3 | Largura do foco compartilhada, cascata e overrides documentados |
| Design System | 2 | 3 | Catálogo de padrões, estados, cores e comportamento por superfície |
| Testabilidade | 3 | 4 | Regressão para filtros inválidos e contratos de rotas, telas e traduções |
| Documentação | 2 | 3 | README e guias conferidos com arquivos e entradas ativos |
| Manutenibilidade | 2 | 3 | Menor acoplamento entre as janelas e mensagens do manifesto contextualizadas |
| Escalabilidade | 2 | 2 | Slugs, perspectivas e conteúdo têm contratos. Catálogos de grande volume seguem fora da amostra |
| Developer Experience | 2 | 3 | Passos de execução, diagnóstico, alteração de conteúdo e publicação rastreáveis |

## Alterações, evidência e risco

| Problema e causa | Solução | Benefício, risco e validação |
|---|---|---|
| AUD-ARCH-001. README colocava Trajetória sob `/sobre/` e misturava a entrada da OdontoFlow com o export Bella Massa | Rotas e fontes identificadas em `README.md`, `docs/ARCHITECTURE.md` e `docs/ARCHITECTURE_DECISIONS.md` | Reduz edição equivocada da fonte. Contratos de base, saída do Vite e rotas PT/EN conferidos |
| `App.tsx` misturava composição de rota e navegação global | Header, footer e identidade compartilhada em `src/site-shell.tsx` | A navegação ganha uma fronteira. Foco e layout foram conferidos em navegador e nas capturas |
| Serviços importava o motor de expansão do diálogo de Projetos | `src/window-motion.ts` é o motor comum. Consumidores mantêm foco, saída e duração próprios | Serviços deixa de depender da implementação do diálogo de Projetos. Os testes cobrem expansão, interrupção e fechamento |
| Nome do manifesto e import dinâmico da mesma tela ficavam em estruturas distintas | Registro único em `src/route-screens.ts` e erro contextualizado em `scripts/render.mjs` | Preload e hidratação seguem a mesma definição. Build e contratos de tela verificam a fronteira |
| AUD-FUN-002. JSON de sessão com busca numérica provocava erro em `normalize` e desmontava o catálogo | `src/project-search.ts` valida o objeto e aplica defaults aos campos inválidos | Recupera o catálogo e mantém os filtros reconhecidos. Caso anterior reproduzido em browser e protegido por testes |
| Preço podia representar mensalidade sem valor ou orçamento e preço juntos | `src/commercial.ts` representa as formas de preço com campos compatíveis | O compilador impede combinações contraditórias. Apresentação e valores comerciais seguem os contratos existentes |
| AUD-UI-001. Folhas distintas repetiam a largura de contorno | `--focus-ring-width` em `src/design-tokens.css` e consumidores de base, Tema, Contato e Liquid Glass | Uso compartilhado de 2 px com cor e offset locais. Comparação visual e testes de foco tratam o risco de regressão |

O inventário AST encontrou 80 declarações de componentes React antes e 81 depois. O grafo interno de imports estáticos não revelou ciclos. Imports dinâmicos literais estão anotados à parte e a resolução de plugins do Vite tem escopo próprio. [Inventário](data/architecture-inventory.json) · [Grafo inicial](data/dependency-graph-before.json) · [Grafo final](data/dependency-graph-after.json)

A revisão de efeitos conferiu remoção de listeners do header, cancelamento do RAF de restauração dos filtros e limpeza dos snapshots de cards. A camada `portfolio-proximity-ink` e seu listener de mídia formam a retenção pequena e constante documentada na 11.3.1. O controlador segue responsável por limpar camada, letras, RAF e listeners. A evidência existente não indica acúmulo de frames da prévia no recorte medido. [Contratos de motion](../../ANIMATIONS.md) · [Perfil de retenção](../portfolio-11-3-1/data/heap-analysis.json)

## TypeScript e contratos de dados

| Check isolado na linha de base | Diagnósticos | Escolha |
|---|---:|---|
| `noFallthroughCasesInSwitch` | 0 | Habilitado para sinalizar queda acidental entre casos |
| `noImplicitReturns` | 4 | Habilitado com retornos explícitos nas fronteiras de plugin e tela |
| `exactOptionalPropertyTypes` | 19 | Adiado. Afeta props opcionais que recebem `undefined` da camada de composição |
| `noUncheckedIndexedAccess` | 112 | Adiado. Afeta a modelagem de arrays e estados na Trajetória, nos controles, formulários e demos |

As non-null assertions caíram de oito para três e os casts de dezesseis para quinze no conjunto analisado. O controle de preço elimina combinações inválidas. Os testes conferem campos obrigatórios PT/EN, slugs expandidos em ambos os idiomas, paths únicos e base relativa. A origem do registro de importação segue validada por fingerprint e fixtures. [Análise de TypeScript](data/typescript-analysis.json) · [Testes dos catálogos](../../../tests/catalog-routes.test.mjs)

## Design System e CSS

O catálogo interno documenta quando usar link, botão, badge, flip, dialog nativo e feedback. Contato conserva a distância de foco por controle, Tema conserva o tratamento de `forced-colors` e Liquid Glass conserva seu foco local. A ordem de carregamento das folhas foi preservada. O inventário registra propriedades consumidas, breakpoints e ocorrências de `!important`. A cobertura visual inclui viewport e estados dinâmicos selecionados. [Catálogo](../../DESIGN_SYSTEM.md) · [Inventário CSS](data/css-analysis.json) · [Comparação visual](data/visual-comparison.json)

## Dependências e manutenção

As seis dependências diretas de produção têm uso rastreável. React e React DOM sustentam hidratação e prerender. Lucide e as fontes entram na interface. EmailJS carrega sob demanda no envio. O audit da raiz retornou um alerta baixo no `minimatch@11.0.9`, transitivo do lint. A consulta de produção retornou zero alertas no recorte do lockfile. A versão corrigida informada pelo advisory é 11.0.10. O lockfile foi preservado e o levantamento cobre a cadeia de dependências da raiz. [Análise de dependências](data/dependency-analysis.json) · [Advisory do minimatch](https://github.com/advisories/GHSA-3924-r96c-gp9w)

Na simulação de onboarding, a trilha README → Arquitetura localizou rotas e preload, catálogos, traduções, tokens, controlador da Trajetória, modais, Contato, importação e build. Testes e Troubleshooting documentam build prévio, porta do preview, travessia de temas e uso dos traces. As fontes distintas da Bella Massa e a dependência do build prévio para a suíte eram pontos de atrito. A avaliação foi uma revisão local guiada pela documentação e pelos comandos do workspace. [README](../../../README.md) · [Arquitetura](../../ARCHITECTURE.md) · [Testes](../../TESTING.md) · [Fluxo de importação](../../PROJECT_IMPORT_WORKFLOW.md)

## Regressão visual e performance

Foram comparados 25 pares no Edge, incluindo desktop escuro em PT, tablet claro em EN, mobile claro em PT, menu, rodapé, mascote, card virado, janelas de projeto e serviço e formulário. As capturas usam movimento reduzido e ações equivalentes. No primeiro candidato, 20 pares ficaram idênticos e a maior diferença foi de 19 pixels. No build final, 16 pares ficaram idênticos e os demais diferiram de 1 a 16 pixels. [Comparação visual](data/visual-comparison.json) · [Capturas finais](evidence/verified/)

Os dez orçamentos de entrada passaram com os limites da 11.3. O verificador existente rodou em um diretório temporário com os limites históricos e o build final 11.4. [Orçamentos](data/budget-check-verified.json)

| Rota | JS de rede antes → depois | Requisições antes → depois | LCP CDP antes → depois | Trabalho total CDP antes → depois |
|---|---:|---:|---:|---:|
| Home | 123.002 → 123.490 B | 27 → 27 | 1.776 → 1.832 ms | 3.605 → 3.443 ms |
| Projetos | 123.002 → 123.490 B | 11 → 11 | 2.840 → 2.588 ms | 2.178 → 2.053 ms |
| Serviços | 147.179 → 147.673 B | 13 → 13 | 3.132 → 3.196 ms | 3.413 → 3.302 ms |

São medianas de três amostras por fase no perfil CDP B, com cache frio e corte de 950 ms após load. Os intervalos de LCP se sobrepõem nas três rotas. A Home teve mediana de 2.372 ms no primeiro candidato e voltou a 1.832 ms na verificação final. O build final manteve o número de requisições nas três rotas. Home e Projetos continuaram sem as telas exclusivas e tiveram acréscimo de 488 bytes de JS. AUD-PERF-001 continua aberto com metas e limitações da 11.3.1, incluindo composição, validação física, campo e apresentação da Bella Massa. [Guardrails](data/performance-guardrails.json) · [Primeiro candidato](data/targeted-performance-after.json) · [Runtime anterior](../portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md)

## Reteste cross-browser

A matriz ampliada inicial registrou 76 aprovações em 81 execuções. Em quatro combinações de idioma e tema no WebKit, a prévia de projeto permitia que um controle do diálogo pai recebesse foco enquanto a prévia continuava aberta. O ensaio isolado confirmou o foco no acionador externo à prévia e o passo seguinte levou ao botão de fechar do diálogo pai. [Matriz inicial](data/final-cross.json) · [Sonda de foco](data/webkit-focus-probe.json)

A correção da prévia aplica foco inicial ao botão de fechar, devolve o foco à prévia se o diálogo pai o receber e explicita a navegação reversa da barra. O listener existe enquanto a prévia está aberta. O fechamento conserva a devolução de foco ao acionador. O primeiro ajuste corrigiu o foco programático, mas o teste de Shift+Tab ainda descobriu uma saída de foco. A segunda iteração tratou essa etapa também. [Implementação](../../../src/project-presentation.tsx) · [Primeira iteração](data/verified-focus-webkit.json) · [Revalidação WebKit](data/verified-focus-webkit-final.json)

O guia de Serviços no Firefox esgotava os 30 s na última ficha, em interações diferentes nas duas tentativas. Os testes foram repartidos em dois grupos por idioma e mantêm as verificações dos 11 serviços e dos quatro painéis em cada idioma. A cobertura e os limites de tempo foram preservados. Os quatro grupos passaram no reteste isolado. [Reteste com a suíte original](data/cross-firefox-isolated.json) · [Reteste repartido](data/verified-guides-firefox.json)

## Resultado final

A 11.4 está concluída no recorte local validado. Passaram lint, typecheck, build, sete testes unitários, quatro testes de importação, 82 testes globais no Edge e 87 execuções na matriz Chromium, Firefox e WebKit. As duas suítes de navegador usaram zero retries. O teste de Contato interceptou o EmailJS. A comparação antes e depois confirmou o mesmo SHA-256 agregado para os 30.983 arquivos regulares de uploads/. [Testes](data/test-results.json) · [Suíte global](data/verified-e2e.json) · [Matriz final](data/verified-cross.json) · [Hashes finais](data/uploads-verified.json)

AUD-ARCH-001 e a recuperação de filtros de sessão foram validados localmente. AUD-UI-001 foi parcialmente tratado pela consolidação do foco e pelo catálogo de padrões. A contenção de foco na prévia ficou registrada como AUD-A11Y-003 e passou no WebKit instalado no ambiente de teste, além dos outros motores da matriz. AUD-PERF-001 mantém as metas anteriores e as limitações já documentadas. [Backlog atualizado](data/issues-status.json) · [Percurso de onboarding](data/onboarding.json)
