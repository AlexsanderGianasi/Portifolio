# Importação de projetos

## Detecção e análise

1. Copie uma pasta completa de projeto para `uploads/` e aguarde o término da cópia. Anote o nome da pasta.
2. Rode `pnpm projects:scan` ou peça ao agente para analisar a pasta usando este guia. `pnpm projects:scan --json` retorna o fingerprint estável e os caminhos não sensíveis inventariados. `pnpm projects:status` faz uma consulta imediata.
3. Leia a documentação e o código da origem. Confirme as tecnologias em uso, a classificação, a arquitetura e as funcionalidades. Trate divergências, simulações, roadmaps e pontos sem confirmação separadamente na análise. Os arquivos recebidos ficam intactos. Scripts e aplicações da origem só podem ser executados com autorização específica.
4. Consulte o cadastro pelo slug e o histórico em `docs/project-imports.json`. O registro é criado na primeira revisão. Ele e os relatórios são locais e estão fora do Git. Preserve os links confirmados, as escolhas editoriais e a ordem de destaque. Se a origem sumir, o cadastro continua disponível.

`pnpm projects:watch` monitora enquanto o terminal estiver aberto. Ele agrupa alterações por duas leituras com intervalo de 800 ms e imprime apenas mudanças de estado. Durante cópias longas, aguarde o término antes de pedir a análise. O scanner usa fingerprints SHA-256, ignora dependências, pastas geradas, links simbólicos e arquivos temporários, e sinaliza nomes de arquivos sensíveis sem listar seus caminhos no resultado. A detecção é local. A interpretação dos arquivos, a decisão editorial e a publicação são etapas separadas.

| Estado | Significado |
| --- | --- |
| `new` / `unlinked` | Origem nova ou cadastro sem vínculo confirmado |
| `updated` | Fingerprint diferente da última revisão registrada |
| `incomplete` | Pasta vazia, leitura instável ou cópia em andamento |
| `conflict` | Colisão de slug ou origem já vinculada |
| `pending-review` / `ready` / `blocked` | Resultado da última revisão registrada |
| `source-missing` | Origem ausente, com histórico preservado |

## Criar ou atualizar as duas perspectivas

- Cadastre um projeto novo em `src/project-drafts.ts` com `published: false`. Use ID e slug estáveis, descrição curta e completa bilíngues, tecnologias verificadas, tipo, status e categoria. Preencha datas quando houver evidência.
- O array `commercial` reúne blocos de problema, solução, benefícios esperados, público, funcionalidades e fluxo. Use `ordered: true` para passos. O array `technical` reúne arquitetura, tecnologias, decisões, componentes, integrações, dados, segurança, testes, limitações e roadmap quando sustentados. Cada bloco aceita título, texto e itens bilíngues. O template omite seções sem conteúdo. Se houver um desafio técnico documentado, explique a abordagem, a solução e o resultado técnico.
- Use `stack` para agrupar as tecnologias por camada e descrever como cada uma é usada. Inclua uma justificativa apenas se ela estiver documentada.
- Use uma URL HTTPS confirmada em `publicUrl` ou `demoUrl`. Para demos locais autorizadas, use a saída pública revisada em `public/projects/<slug>/` ou integre uma entrada própria ao Vite. A origem recebida permanece intacta. Preencha `repositoryUrl` e `documentationUrl` somente quando os links forem públicos. Sem destino aprovado, deixe os campos de demonstração ausentes.
- Copie somente imagens autorizadas, revisadas e sanitizadas para `public/images/projects/<slug>/`. Preencha dimensões e texto alternativo bilíngue. O card indica quando a imagem ou a demonstração está indisponível.
- Rode `pnpm projects:review` para ver rascunhos no servidor local. A configuração de produção exclui a fonte dos rascunhos e usa apenas os projetos publicados.

## Registrar a revisão e publicar

1. Escreva `docs/project-imports/<slug>.md` com o estado da análise, arquivos relevantes, tecnologias, funcionalidades implementadas e planejadas, divergências, pendências, arquivos do portfólio alterados e validações.
2. Tire um novo scan e compare o fingerprint com o inicial. Se mudou durante a análise, reavalie as diferenças. Para auditoria integral, compare também os hashes da origem antes e depois, inclusive dos arquivos excluídos do inventário automático, sem incluir segredos no relatório.
3. Registre o trabalho com `pnpm projects:record "<pasta>" <slug> <fingerprint> <pending-review|ready|blocked> docs/project-imports/<slug>.md`. O comando confere o fingerprint atual e preserva o histórico. Repetir a mesma revisão mantém um único registro.
4. Após revisão dos dados e autorização de publicação, mova o registro editorial do rascunho para `src/portfolio-projects.ts` e mude `published` para `true`. Retirar de publicação significa mover a entrada de volta para `src/project-drafts.ts`, manter o slug e usar `published: false`. O histórico da importação fica fora dessa movimentação.
5. Use `featuredOrder` apenas para escolhas explícitas. A Home usa os três primeiros destaques. O catálogo lista todos os projetos publicados.
6. Rode `pnpm projects:validate`, `pnpm lint` e `pnpm typecheck`. Gere o build com `PORTFOLIO_BUILD=test` e rode `pnpm test:projects` e `pnpm test:e2e`. Verifique a navegação, as duas perspectivas, o teclado, os idiomas, os temas e a abertura da demonstração em nova aba. Deploy, commit e push exigem autorização.

## Compartilhar

Em português, a apresentação comercial fica em `/projetos/<slug>/` e a técnica em `/projetos/<slug>/tecnica/`. Em inglês, use `/en/projects/<slug>/` e `/en/projects/<slug>/technical/`. O seletor troca o conteúdo na mesma página e atualiza o histórico do navegador. Cada perspectiva tem HTML estático próprio para acessos diretos ou sem JavaScript. O perfil `release` com `SITE_URL` gera canônicas, idiomas alternativos, imagens de compartilhamento e sitemap. A publicação serve a saída `dist/`.
