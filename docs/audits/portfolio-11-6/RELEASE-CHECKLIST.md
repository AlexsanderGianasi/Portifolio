# Checklist de release

- [ ] Confirmar domínio, raiz pública ou prefixo, provedor e acesso autorizado. Conferir também o comportamento de `/en.html` no host.
- [ ] Confirmar configuração do EmailJS ou aprovar operação temporária com contato direto e formulário desabilitado.
- [ ] Registrar referência Git, alterações locais, ferramentas e configuração sem valores sensíveis. Rodar instalação congelada, lint, typecheck, testes unitários, importação e a matriz de navegador no perfil de teste.
- [ ] Rodar o build de release. Validar arquivo por arquivo, sitemap, metadados, hash, orçamentos e saída pública separada das origens privadas.
- [ ] Conferir o smoke do staging com autenticação ou noindex, 404 PT/EN, PDF, iframe, CSS, JS, compressão, MIME, cache e cabeçalhos em Report-Only.
- [ ] Arquivar versão anterior e candidata com hashes. Confirmar aprovação antes da troca de versão.
- [ ] Após autorização de publicação, confirmar status, certificado, cache, JS, imagens, duas demos, 404 e compartilhamentos sociais. Comparar o manifesto publicado com a versão aprovada.
- [ ] Registrar resultado e executar rollback se surgirem falhas críticas.

## Envio real após autorização específica

1. Confirmar destinatário fixo, serviço, templates, remetente e Reply-To. Conferir os campos do orçamento, da oportunidade e de outros assuntos.
2. Restringir a origem de produção na conta e conferir limites e procedimento de abuso.
3. Com autorização expressa, enviar uma mensagem sintética identificável em cada uma das três intenções.
4. Registrar feedback do navegador, recebimento real, pasta de spam e teste de resposta. Conferir tratamento de falha sem inserir dados pessoais de visitantes.
5. Se houver timeout, conferir a caixa antes de repetir. Registrar falhas e desabilitar a integração por configuração se for preciso manter os canais diretos em funcionamento. [Configuração de domínio EmailJS](https://www.emailjs.com/docs/faq/can-i-add-my-domain-to-allowlist/)
