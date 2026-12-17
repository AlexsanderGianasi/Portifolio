# Rollback

Associe cada versão aprovada ao SHA do Git, snapshot de alterações, perfil de build e hash do manifesto. Mantenha o diretório de saída completo da última versão estável e registre o endereço e a configuração do host. Preserve também o redirecionamento de HTTPS, documentos de erro, cabeçalhos e cache.

1. Antes da troca, registre a versão ativa e o método de restauração disponível no host.
2. Considere críticas as falhas que impedem abrir Home PT/EN, carregar chunks, consultar projetos ou serviços, usar contato aprovado ou entregar 404/SEO corretos. Se a falha afetar somente o EmailJS, confirme primeiro o estado no provedor e a disponibilidade dos canais diretos.
3. Restaure atomicamente a versão estável e seu conjunto de arquivos. Em host por diretório, use a troca de apontamento permitida pelo provedor. Evite recombinar HTML e JS de versões diferentes. Mantenha os assets com hash da versão anterior durante a propagação de cache.
4. Revalide HTML e sitemap no CDN, invalidando recursos mutáveis se o provedor exigir. Confira HTTPS, Home PT/EN, Contato, 404, PDF, demos e a resposta dos principais assets. Confronte os hashes com a versão restaurada.
5. Registre versão, hora, falha, resultado e operação de recuperação. Ajuste os comandos ao host confirmado.

O plano foi preparado com dois artefatos locais e manifestos. A troca de versão e a recuperação efetiva dependem da hospedagem e de autorização. [Guia de hospedagem](DEPLOYMENT-GUIDE.md)
