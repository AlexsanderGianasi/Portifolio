# Portfólio 11.6 · Preparação para publicação

16 de dezembro de 2026. **RELEASE CANDIDATE — EXTERNAL VALIDATION PENDING.** A instalação congelada e os builds de staging e release passaram em workspace limpo. O candidato usa o endereço público documentado no currículo e desabilita o envio pelo formulário durante a auditoria. A entrega efetiva depende da conta EmailJS, da hospedagem confirmada e de autorização. [Matriz de prontidão](PRODUCTION-READINESS.md) · [Estado inicial do Git](data/git-before.txt)

## Resultado técnico

- O build de release contém 56 documentos HTML. O sitemap lista as 50 páginas elegíveis e coincide com suas canônicas e alternativas PT/EN. O HTML de erros, aliases e demos tem noindex. O build isolado em `/portfolio/` validou as referências relativas e os metadados absolutos. [Rotas](data/route-inventory.json) · [Relatório de SEO](SEO-REPORT.md)
- O cartão padrão de compartilhamento reutiliza o avatar aprovado em dois JPEGs de 1200 × 630 px. O validador conferiu os caminhos, dimensões, títulos e descrições. LinkedIn, WhatsApp, Discord e Facebook ainda precisam processar as prévias no ambiente publicado. [Cartão PT](../../../public/images/share-pt.jpg) · [Cartão EN](../../../public/images/share-en.jpg)
- O perfil de produção exige URL HTTPS válida e uma configuração explícita do contato. Em teste, IDs sintéticos e respostas interceptadas cobriram carregamento, sucesso, erro, tempo limite e bloqueio de duplicatas. O formulário preserva o rascunho em falha, e a página pré-renderizada oferece recarga manual quando um chunk falha. [Recuperação em Contato](evidence/after/contact-failure.png) · [Validação do servidor](data/host-smoke.json)
- O transporte do navegador usa a API REST do EmailJS, com timeout de 12 segundos. O scanner local não encontrou os padrões de segredos pesquisados ou mapas de origem no artefato. O ajuste de minimatch para 11.0.10 eliminou o alerta registrado no audit. O candidato de CSP Report-Only passou no recorte local após autorizar as fontes incorporadas. [Segurança](SECURITY-REPORT.md) · [Privacidade](PRIVACY-REPORT.md) · [Dependências](data/dependency-analysis.json)
- O candidato de release contém **256 arquivos**, totalizando 37.039.311 bytes. O SHA-256 do manifesto é `cb87936587ca3f757dea01ed7a9812105e532815c4af02eea9640e2b4b8dc855`. O currículo manteve o mesmo SHA-256 da 11.5. O manifesto registra os hashes individuais, e o guia define publicação por versão, cache de assets e rollback. [Manifesto](data/build-validation.json) · [Publicação](DEPLOYMENT-GUIDE.md) · [Rollback](ROLLBACK-GUIDE.md)

## Validação local

Lint, typecheck, build, 9 testes unitários, 4 de importação, 89 testes no Edge e 108 execuções em Chromium, Firefox e WebKit passaram. As matrizes finais correram com zero retries. O servidor de auditoria exercitou status 308 e 404, idioma, MIME, Brotli, gzip, cabeçalhos, cache, currículo e prévias das duas demos. [Testes](data/test-results.json) · [Smoke HTTP](data/host-smoke.json)

Foram comparados 25 pares de capturas. A diferença visível no catálogo desktop corresponde a duas imagens que ainda estavam carregando na captura de referência. As áreas já renderizadas mantiveram composição, textos e controles. As falhas simuladas de imagem, fonte, iframe e chunk preservaram caminhos de leitura ou recuperação. [Comparação visual](data/visual-comparison.json) · [Falhas simuladas](data/resource-failures.json)

Os dez orçamentos passaram. O JS gzip de entrada dos caminhos do portfólio aumentou entre 332 e 509 bytes, e o CSS de entrada aumentou 39 bytes. Os orçamentos das duas demos permaneceram com os mesmos tamanhos. As medianas de LCP das seis rotas medidas foram de 1.764 a 3.168 ms no perfil CDP anterior. A referência histórica da 11.5 ajuda a dimensionar o resultado. A série de três amostras por rota não estabelece uma regressão nova. **AUD-PERF-001 permanece aberto**, incluindo o título tardio da Bella Massa. [Orçamentos e amostras](data/performance-guardrails.json) · [Referência 11.3.1](../portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md)

O fingerprint de `uploads/` coincide antes e depois, com 30.983 arquivos, 827.427.472 bytes e SHA-256 `448afa16d456eec00599d675421cd2b783523e4605a951acb76dbb530747ccf9`. [Referência](data/uploads-before.json) · [Conferência final](data/uploads-after.json)

## Validação externa pendente

O domínio consultado já responde em HTTPS, com redirecionamento da variante HTTP. Na consulta, o host público respondeu 404 para o sitemap. O estado do release auditado e o do site atualmente servido são independentes. AUD-SEO-001 foi validado localmente e depende da conferência do sitemap, aliases, 404 por idioma e cards sociais no host autorizado. AUD-PRIV-001 mantém pendências do proprietário. Os registros AUD-UI-001, AUD-UX-001 e AUD-REC-001 preservam a situação da 11.5. [Consultas HTTP](data/external-links.json) · [Backlog](data/issues-status.json)

O aceite externo inclui configuração real de hospedagem e EmailJS, dispositivos físicos, política de privacidade após a entrega, currículo e acesso ao LinkedIn. Use os roteiros de publicação e recuperação após confirmação do proprietário. [Pendências](PENDENCIAS-DO-PROPRIETARIO.md) · [Checklist de release](RELEASE-CHECKLIST.md) · [Checklist físico](PHYSICAL-DEVICE-CHECKLIST.md)
