# Segurança e privacidade

A revisão defensiva usou código, build e navegação normal. O build contém catálogo público e demos estáticas. A verificação de importação confirmou isolamento de drafts e material privado em fixture. O inventário não detectou os originais de uploads na saída pública consultada.

| Eixo | Estado |
|---|---|
| Dependências do site | O audit npm da raiz em modo produção apontou zero avisos conhecidos no momento da consulta. |
| Dependências de desenvolvimento | Um aviso baixo em minimatch transitivo de lint e parser. A cadeia de ferramentas é separada do JavaScript distribuído. [Advisory](https://github.com/advisories/GHSA-3924-r96c-gp9w) |
| Separação de dados | Vite valida nomes e extensões privadas conhecidas e barra symlinks em public. Imports de originais e registros privados são impedidos no build. O importador exige registro e revisão. |
| Formulário | Validação nativa, conteúdo obrigatório, limites e um bloqueio concorrente por instância. A chave pública do SDK é usada no cliente. O bloqueio local não mede quota ou política de origem no provedor. |
| Fluxo de dados | Nome, e-mail, empresa opcional, motivo, assunto e mensagem seguem para EmailJS. Não há explicação de finalidade ou processador junto ao botão. Retenção, quota, política antiabuso e origem permitida dependem da conta. |
| Links e iframe | Links do portfólio em nova aba usam rel. A prévia tem referrer restrito, sandbox com scripts, mesma origem, formulários e popups. Rever o conjunto de permissões ao definir a política da publicação. |
| Hospedagem | A resposta do preview HTTP local não comprova HTTPS, CSP, frame-ancestors ou cabeçalhos do host. Teste as políticas no alvo escolhido. |

EmailJS foi interceptado para falha, sucesso e bloqueio de repetição durante envio. Entrega real, titularidade das contas e política da operação final ficaram fora da execução. A auditoria não reproduziu vulnerabilidades nem buscou acesso a terceiros. [Auditoria npm](data/dependency-audit.json) · [Produção](data/dependency-audit-prod.json) · [Headers locais](data/targeted-retests.json) · [Configuração](../../../vite.config.ts)
