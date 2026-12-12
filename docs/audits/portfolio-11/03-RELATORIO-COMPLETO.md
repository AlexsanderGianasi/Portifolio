# Relatório integrado de testes

## Leitura dos resultados

“Aprovado” se refere ao fluxo observado. “Reprovado” indica um comportamento quebrado de acordo com a expectativa, com reprodução ligada ao backlog. “Parcial” indica cobertura ou resultado misto. “Identificado por código” é um diagnóstico estático. “Pendente” marca infraestrutura, teste manual ou estado fora da amostra.

| Evidência | Executado | Resultado |
|---|---:|---|
| Build, lint, typecheck | 3 validações | Aprovados |
| Playwright existente em Edge | 47 casos | 47 aprovados, 0 reprovados, 0 flaky, 0 pulados |
| Importação existente | 4 casos | 4 aprovados |
| Inventário do build | 56 HTML + 2 URLs ausentes | 56 respostas 200 e 2 respostas 404 esperadas. A resposta para URL EN ausente veio em PT |
| Links internos distintos | 58 | Nenhum destino HTTP quebrado detectado e nenhum fragmento estático ausente na amostra |
| Matriz | 1.508 combinações das 26 resoluções obrigatórias, 480 varreduras e 60 reflows | 2.048 medições, com excesso horizontal localizado em Habilidades |
| Cenários novos instrumentados | 81 tentativas iniciais, além de dois lançamentos inicialmente indisponíveis | 64 aprovações e 17 alertas iniciais. Retestes distinguiram defeitos e seletor ambíguo. Chromium e Chrome Dev foram usados na rodada complementar |
| Axe | 39 análises | 32 sem achados da ferramenta, 7 com achados agrupados em três regras |
| Lighthouse e CDP | 6 auditorias e 40 navegações | Duas rotas abaixo de 90 em Performance LH. Cache/rede lenta foram quantificados |
| Evidência visual | 202 PNGs, um WebM e um trace Playwright | 58 caminhos com página inteira e primeira viewport em desktop, além de capturas mobile, estados interativos, cinco pontos de expansão e defeitos |

A rodada ampliada conservou logs brutos. Dez alertas iniciais WebKit apontavam menu, quatro apontavam consulta sem acento, dois eram de troca de documento em 404 e um era do seletor genérico do próprio teste de hover. O reteste executou filtros com o seletor correto, capturou os três formulários EN e verificou que a preferência clara permaneceu depois da troca. [Logs iniciais](data/interaction-tests.json) · [Retestes](data/reproductions.json) · [Registro agregado](data/test-results.json)

## Resultado por página

| Página ou fluxo | Estado | Evidência |
|---|---|---|
| Home | Aprovado em Edge para destaque, primeira dobra desktop, CTA e LogoLoop. Touch no menu falha em WebKit | Suíte, matriz e reteste |
| Sobre | Aprovado em saídas por teclado/desktop. Navegação mobile herda falha do header em WebKit | URLs observadas e capturas |
| Trajetória | Aprovada para dez capítulos, índice, 2 s aproximados, back/forward, leitura e movimento reduzido. Desempenho parcial | Suíte, gravação e Lighthouse 77 |
| Projetos | Filtros individuais e combinados, ordenação, ausência de resultados e restauração de estado aprovados. Reprovado para nomes sem diacrítico | Reteste por query e lista de cards |
| Três estudos de caso | Frente, verso, abertura, cinco pontos da expansão, ESC durante reabertura e retorno de foco verificados. Rótulo de prévia reprovado no axe | Sequências dos três slugs e dados de movimento |
| Habilidades | Alternância, URL, teclado e histórico aprovados. Excesso horizontal reprovado na faixa intermediária | Matriz e teste do pseudoelemento |
| Serviços | 11 cards, dois temas e línguas, preços consistentes nas 22 comparações, abas e fechamento aprovados. Performance e sobreposição do mascote em tablet parciais | Suite, comparação e hit test |
| Contato | Redesign ativo, prefill, rascunhos, cópia e estados EmailJS interceptados aprovados. Troca de idioma perde contexto | Suíte e captura |
| 404 | Erro HTTP e retorno disponíveis. Fallback EN e skip link na URL inválida parciais | HTTP, axe e reteste de foco |
| OdontoFlow | Demo abriu. Seleção de dia/hora e confirmação da simulação aprovadas | [Captura](evidences/screenshots/odontoflow-agendamento-simulado.png) |
| Bella Massa | Demo abriu com loader, avaliações e navegação verificadas. Carregamento móvel frio abaixo do alvo | Playwright e CDP |

O Edge foi usado no lote completo. Firefox 159 desktop passou nos 12 smoke tests de rota. Playwright Chromium 159, Chrome Dev 161 e Firefox com touch passaram nos fluxos direcionados após instalação. WebKit 27.2 executou o perfil iPhone 13 e reproduziu o defeito. Nenhum navegador foi apresentado como aparelho físico.

## Famílias pendentes

1. Safari iOS e iPadOS físicos e Chrome Android físico, incluindo teclado nativo e safe areas.
2. NVDA, VoiceOver, comando por voz e modo de contraste alto em dispositivo.
3. Pinça/zoom nativo, orientação e interações simultâneas em aparelhos.
4. INP de campo, CPU/GPU de aparelho e validação real de frame pacing.
5. HTTP/HTTPS, CSP, redirects e erro localizado no host de produção.
6. Entrega EmailJS, limites da conta, recepção WhatsApp e serviços externos autenticados.
7. Indexação real, visualização social por plataforma e direitos/formalidade dos ativos de marca.

A conferência de fontes e dados preexistentes usa hashes Git antes/depois. [Inventário](data/routes.json) · [Comparação de integridade](data/integrity.json) · [Prontidão](20-PRONTIDAO-PARA-PRODUCAO.md)
