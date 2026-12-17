# Privacidade e EmailJS

Contato solicita nome, e-mail, mensagem e motivo. O assunto, empresa e tipo de oportunidade dependem da intenção. O formulário de Serviços permite motivo e assunto. Ao enviar com integração habilitada, o visitante encaminha nome, e-mail e campos de contexto à API EmailJS. Empresa e tipo de oportunidade integram o texto da mensagem quando preenchidos. O destinatário esperado e qualquer política após a entrega dependem da conta. [Fluxo de dados](data/privacy-inventory.json)

O texto fica no formulário durante o preenchimento. Motivo e identificadores conhecidos de serviço, plano ou projeto podem constar no URL. O formulário conserva o rascunho em erro, timeout, configuração indisponível e mudança de intenção durante a sessão da página. O aplicativo usa armazenamento persistente para tema e modo leitura, e armazenamento de sessão para introdução e recuperação de catálogo. O código revisado não adiciona cookies de rastreamento, analytics ou pixels. Serviços externos visitados por link e a operação do EmailJS podem ter comportamento próprio. A amostra local bloqueou conexões externas e a análise de rede durante a simulação foi limitada ao navegador de teste.

O aviso existente descreve a finalidade e o processador junto ao botão em ambos os formulários. Quando a integração está indisponível, a interface indica e-mail direto e conserva o rascunho. Após um timeout, a interface pede confirmação por e-mail, pois a entrega fica incerta.

## Confirmações da operação

- Qual caixa recebe orçamento, oportunidade e outros assuntos, e quem tem acesso?
- Qual o procedimento para pedidos de acesso ou remoção, e quem responde?
- Quais são a retenção, os provedores e as regras de exclusão da caixa de entrada e da conta EmailJS?
- Quais origens de produção podem enviar e como são tratados quotas, abusos e incidentes?
- O proprietário pretende adotar uma página de privacidade após formalizar essas respostas?

As respostas fundamentarão a minuta de privacidade. O candidato contém o aviso factual já validado localmente. [Pendências do proprietário](PENDENCIAS-DO-PROPRIETARIO.md)
