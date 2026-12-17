# Matriz de prontidão

**RELEASE CANDIDATE — EXTERNAL VALIDATION PENDING**

| Categoria | Evidência e limite | Próxima ação e responsável | Criticidade |
| --- | --- | --- | --- |
| Build | Instalação congelada e dois builds em ambiente limpo. O candidato está inventariado e tem hash. | Operação guarda o manifesto e homologa a versão que será publicada. | Alta |
| SEO | 50 URLs canônicas, alternativas recíprocas, sitemap XML e noindex conferidos localmente. O site observado ainda devolve 404 no sitemap. | Operação verifica indexação, sitemap, aliases e crawlers após autorização. | Alta |
| Segurança | Revisão defensiva, scanner de artefatos e lockfile com alerta baixo corrigido. | Operação valida configuração real, isolamento, permissões e políticas aplicáveis no host. | Alta |
| Privacidade | Aviso factual preservado. Destino, retenção e atendimento de titulares dependem do proprietário. | Proprietário confirma operação e prevê canal de resposta. | Alta para formulário |
| Domínio | Domínio do currículo responde. O ambiente de publicação continua a confirmar. | Proprietário confirma a origem e o subdiretório. | Alta |
| Hospedagem | LiteSpeed observado no HTTP existente. Compatibilidade descrita para três abordagens. | Proprietário confirma acesso e configuração. | Alta |
| HTTPS | HTTPS respondeu e HTTP redirecionou no domínio consultado. | Operação confirma cadeia de certificado, redirects e configuração da versão candidata quando publicada. | Alta |
| EmailJS | Sucesso, erro, indisponibilidade, repetição e timeout exercitados localmente. | Proprietário confirma serviço e destinatário e autoriza o envio real. | Alta |
| Cache | Matriz verifica revalidação, imutabilidade por hash e negociação de compressão no servidor de auditoria. | Operação aplica e verifica cache e atomicidade no host. | Alta |
| Headers | Report-Only revisado para as fontes incorporadas, com prévias sob política de mesma origem. | Operação valida política por caminho, respostas de erro e HSTS antes de aplicar. | Alta |
| Links | Domínios de portfólio, HS Imãs e GitHub responderam. LinkedIn bloqueou o cliente automatizado. | Proprietário confirma LinkedIn e WhatsApp no ambiente natural. | Média |
| Currículo | PDF em português, hash idêntico e download validado. | Proprietário confirma informações editoriais e eventual versão em inglês. | Média |
| Performance | Dez orçamentos passaram. AUD-PERF-001 e o título tardio de Bella Massa seguem abertos. | Avaliar o host e repetir medições apropriadas com dispositivos e ambiente reais. | Média |
| Acessibilidade | Suíte e testes de foco cobrem teclado, diálogos e fallback. | Validar leitores de tela e toque em dispositivos físicos. | Média |
| Dispositivos físicos | Guia de teste preparado. | Proprietário e operação registram a matriz física. | Média |
| Rollback | Procedimento e manifestos disponíveis. | Operação confirma a forma de troca atômica e a versão estável no host. | Alta |
| Documentação | Auditoria com evidências, guias e checklist. | Proprietário aprova as decisões externas e o candidato. | Alta |

[Manifesto](data/build-validation.json) · [SEO](SEO-REPORT.md) · [Guia de hospedagem](DEPLOYMENT-GUIDE.md) · [Pendências](PENDENCIAS-DO-PROPRIETARIO.md)
