# Avaliação de recrutamento

Simulação editorial e em navegador. Os registros de tempo indicam o que estava disponível para leitura na tela, sem representar participantes ou velocidade humana de leitura. Contam-se cliques, toques ou ativações de teclado entre pontos do caminho. [Referência](data/first-impression-before.json) · [Versão revisada](data/first-impression-after.json)

| Recorte | Caminho e achado | Atrito observado |
| --- | --- | --- |
| Home em 5 segundos | Nome, função e proposta aparecem no Hero. Em PT a 390 px, o menu leva ao Contato. Em EN a 1440 px, Contato aparece na navegação. | A referência descrevia soluções genéricas. O texto revisado nomeia JavaScript, TypeScript e React. |
| Recrutador em 15 segundos | Home mostra área de atuação e busca pela primeira vaga formal. Projetos, Serviços e currículo são acionáveis. Um clique abre os destaques ou o PDF. | O currículo abre em português nas duas interfaces. No mobile, a navegação para Contato exige abrir o menu. |
| Recrutador em 60 segundos | Home tem GitHub e LinkedIn no Hero. O caminho Home → Projetos → Ver todos os projetos pede duas ativações. Contato é uma ativação no desktop ou duas no mobile. Sobre e Habilidades dão contexto sobre estudo e trabalho. | O estado de login do LinkedIn e o dispositivo usado afetam a validação externa. |
| Líder técnico | Home → destaque → catálogo → caso → perspectiva técnica. A partir do catálogo, duas ativações abrem caso e perspectiva. HS Imãs e Bella Massa oferecem repositório público. | OdontoFlow tem demo navegável, com código disponível apenas nas fontes locais auditadas. |
| Desenvolvedor | Uma ativação leva de Habilidades ao caso. O caso relaciona tecnologias a comportamentos observáveis. | A contribuição por arquivo e por ferramenta na origem de cada projeto depende de confirmação. |
| Visitante internacional | Atalho EN e catálogo localizado levam à mesma evidência. A interface aponta para os mesmos repositórios e o mesmo currículo. | A leitura do currículo pede português. |

## Evidência técnica e autoria

HS Imãs é uma entrega comercial real. O site público exibe produtos, serviços e contato. O repositório sustenta a descrição de site em HTML, CSS e JavaScript, incluindo a abertura do menu em telas menores e a seleção do item ativo. O recorte de contribuição vem da Trajetória, do currículo e do cadastro local. [Site HS Imãs](https://www.hsimas.com/) · [Código da navegação](https://github.com/AlexsanderGianasi/HsImas--Concluido-/blob/main/assets/js/main.js)

Bella Massa é um projeto pessoal demonstrativo. Cardápio, galeria e confirmação de formulário podem ser observados, e o repositório documenta a implementação em Next.js e suas dependências. A atribuição por componente depende de confirmação. OdontoFlow demonstra tratamentos, dúvidas frequentes e a seleção de horário com confirmação no navegador. O caso técnico delimita o que uma integração real exigiria. [Repositório Bella Massa](https://github.com/AlexsanderGianasi/Projeto-Padaria) · [Cadastro dos casos](../../../src/portfolio-projects.ts)

Habilidades distingue aplicação em projeto, uso prático, fundamentos e aprofundamento. React e TypeScript têm evidência em OdontoFlow e Bella Massa, enquanto tecnologias de back-end como Node.js e PostgreSQL aparecem em aprofundamento. Curiosidade, autonomia e persistência têm episódios na Trajetória. Uso de IA é descrito com verificação do comportamento antes de incorporar código. [Habilidades](../../../src/skills-content.ts)

## Currículo

O navegador baixa `Alexsander_Gianasi_Curriculo.pdf` em PT e EN a 320 px. A página tem hierarquia de títulos e texto legível no render A4, texto extraível e estrutura marcada. As quatro anotações levam ao e-mail, ao portfólio, ao GitHub e ao LinkedIn. O domínio do portfólio respondeu HTTP 200 e o LinkedIn bloqueou a checagem automatizada. A ordem de leitura com tecnologia assistiva ainda precisa de verificação. Nome, graduação em andamento, foco front-end, interesse full stack e busca pela primeira oportunidade formal são coerentes com a revisão. A data de HS Imãs, a alegação de desempenho comercial e duas entradas do currículo precisam da revisão indicada abaixo. [Evidência do currículo](data/resume-validation.json) · [GitHub](https://github.com/AlexsanderGianasi) · [Pendências](PENDENCIAS-DE-CONFIRMACAO.md)
