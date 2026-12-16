# Portfólio 11.5 · Comunicação profissional e comercial

14 de dezembro de 2026 · Revisão local a partir de `bc4ac04`, com as alterações da 11.4 presentes no workspace. [Estado inicial do Git](data/git-before.txt)

A Home apresenta Alexsander Gianasi como desenvolvedor front-end, nomeia JavaScript, TypeScript e React e informa a busca pela primeira vaga formal. A seção Sobre e a Trajetória dão contexto à graduação em andamento e à prática em projetos próprios e freelance. Os estudos de caso distinguem a entrega comercial da HS Imãs, o projeto pessoal demonstrativo Bella Massa e a demonstração comercial OdontoFlow.

Serviços explica escopo, mensalidades aplicáveis e custos externos antes do catálogo. Os 11 serviços e três planos mantêm os valores de referência. Contato oferece WhatsApp junto às ações do Hero e preserva a escolha entre orçamento, oportunidade profissional e outros assuntos. Contato e Serviços descrevem finalidade, encaminhamento via EmailJS, rascunho e canal para dúvidas junto ao botão de envio.

## Antes e depois

Escala de 1 a 4 aplicada a observações locais e jornadas simuladas. [Critérios](CRITERIOS-DE-AVALIACAO.md)

| Dimensão | Antes | Depois | Evidência e limite |
| --- | --- | --- | --- |
| Clareza profissional | 2 | 4 | O texto abre com o que Alexsander faz, a stack e a busca pela primeira vaga formal. |
| Primeira impressão | 3 | 4 | Nome, projeto, currículo e serviços seguem acessíveis. No mobile o texto ocupa menos linhas. |
| Apresentação técnica | 3 | 4 | Exemplos concretos ligam React à seleção de horário e ao estado da confirmação. O caso explicita os limites da demo. |
| Prova de autoria | 2 | 3 | Há atribuição do trabalho em HS Imãs e código disponível em HS Imãs e Bella Massa. A confirmação por componente permanece pendente. |
| Credibilidade | 3 | 3 | O site e os repositórios sustentam as entregas descritas. O currículo tem datas e uma alegação de vendas a verificar. |
| Experiência do recrutador | 3 | 4 | Projetos em destaque, catálogo e caso têm rótulos distintos. O currículo vem pelo download existente. |
| Experiência do cliente | 3 | 4 | O Hero exemplifica usos e condições antes dos guias de escopo. |
| Transparência comercial | 3 | 4 | Valores iniciais, recorrência sugerida e custos externos ficam explícitos. |
| Descoberta de serviços | 4 | 4 | Home, menu e catálogo mantêm os caminhos verificados. |
| Facilidade de orçamento | 4 | 4 | Serviço, plano e projeto têm contexto conhecido e localizado. Os testes cobriram retorno e recarga. |
| Facilidade de contato | 2 | 3 | WhatsApp aparece no Hero, acima da dobra nos cinco tamanhos de celular em retrato. Duas telas em paisagem pedem rolagem. |
| Privacidade | 1 | 3 | Aviso visível e associado ao botão nos dois formulários. Retenção e acesso externo precisam de confirmação. |
| Qualidade das traduções | 3 | 4 | Textos revisados descrevem a mesma atuação e os mesmos destinos. O download oferece o PDF em português. |

[Primeira impressão](data/first-impression-after.json) · [Recrutamento](AVALIACAO-RECRUTAMENTO.md) · [Jornada comercial](AVALIACAO-COMERCIAL.md) · [Inventário](INVENTARIO-DE-CONTEUDO.md)

## Escopo técnico e visual

As alterações se concentram nos textos, em um link secundário e no aviso de formulário. Os pares de capturas mostram a mesma identidade de cor, personagens, ilustrações, superfícies e estrutura. O texto mais curto da Home mobile adianta o currículo e a indicação para explorar o trabalho. O aviso segue os tokens de cor existentes. A matriz cobre seis páginas, dois idiomas e 13 dimensões, num total de 156 verificações. Os testes incluem gesto, movimento reduzido, animações, cards, filtros, modais, foco, retorno e histórico. [Capturas da Home antes](evidence/before/mobile-home.png) · [Home depois](evidence/after/mobile-home.png) · [Contato mobile](evidence/after/mobile-contact.png) · [Aviso no formulário](evidence/after/tablet-contact-form.png) · [Matriz de telas](data/viewport-matrix.json)

O build estático e as duas demos independentes passaram nos dez orçamentos existentes. A quantidade de requisições se manteve nas seis rotas medidas. O JS de entrada cresceu entre 400 e 777 bytes gzip nas rotas do portfólio. Isolar o texto do aviso retirou 1.780 bytes gzip de Serviços em relação ao primeiro candidato. Os JS e CSS de entrada das duas demos mantiveram o tamanho. [Orçamentos finais](data/budget-check-after.json) · [Primeiro candidato](data/budget-check-candidate.json)

| Rota | LCP mediano antes | LCP mediano depois |
| --- | --- | --- |
| Home | 1.916 ms | 1.868 ms |
| Projetos | 2.816 ms | 2.772 ms |
| Serviços | 3.204 ms | 3.176 ms |
| Contato | 2.948 ms | 2.416 ms |
| Habilidades | 2.144 ms | 2.120 ms |
| Trajetória | 2.312 ms | 2.380 ms |

São três amostras por rota no Edge com limitação de rede e CPU via CDP e janela de `load + 950 ms`. Os intervalos de LCP de Trajetória se sobrepõem apesar do aumento da mediana. As medianas de tempo de tarefa mudaram de −418 a +69 ms entre rotas. Esse recorte é sensível ao ambiente e não confirma uma nova regressão de runtime. AUD-PERF-001 segue aberto, incluindo o título tardio em Bella Massa. [Amostras e medianas](data/performance-guardrails.json) · [Relatório 11.3.1](../portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md)

O fingerprint antes e depois cobre 30.983 arquivos e 827.427.472 bytes em `uploads/`. O SHA-256 composto é `448afa16d456eec00599d675421cd2b783523e4605a951acb76dbb530747ccf9`. Os comandos usaram Node.js 24.13.1 e pnpm 12.23.0. A referência local passou em lint, typecheck, build, sete testes unitários, quatro de importação e 82 testes Edge. A revisão passou em lint, typecheck, build, sete unitários, quatro de importação, 86 testes Edge e 99 execuções em Chromium, Firefox e WebKit, com zero retries. A matriz inclui as 87 execuções de referência cross-browser e mais 12 dos novos cenários. Os testes dos formulários usam respostas interceptadas. [Referência](data/before-exits.json) · [Fingerprint](data/uploads-after.json) · [Resultados](data/test-results.json)

Na checagem com as duas suítes em paralelo, o teste do guia em português no Firefox atingiu o limite de 30 segundos no sexto serviço. As últimas verificações apareceram no trace durante a preparação da evidência do timeout. A matriz final usa a configuração padrão, de forma isolada. [Execução concorrente](data/parallel-cross.txt)

## Pendências

O currículo local foi baixado em ambos os idiomas e conferido visualmente em uma página com texto extraível e links. A proposta de revisão do PDF cobre a métrica de vendas, a data da HS Imãs e a apresentação dos projetos ainda sem evidência pública. O restante depende de validação externa, incluindo a conta do LinkedIn, dispositivos físicos, a configuração de entrega do EmailJS e o tratamento de dados depois do recebimento. [Confirmações e proposta de currículo](PENDENCIAS-DE-CONFIRMACAO.md)

AUD-PRIV-001 está validado localmente. AUD-UX-001, AUD-REC-001 e AUD-UI-001 foram parcialmente tratados. As validações e pendências herdadas, entre elas a de foco já validada em AUD-A11Y-003, estão registradas com suas referências. A publicação continua dependente de autorização. [Backlog revisado](data/issues-status.json) · [Referência 11.4](../portfolio-11-4/RELATORIO-CONSOLIDADO-11-4.md)
