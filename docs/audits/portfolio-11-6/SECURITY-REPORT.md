# Segurança

Formulários usam validação nativa, limites de campo e bloqueio de requisições simultâneas por instância. A integração usa a API REST oficial do EmailJS com timeout cancelável de 12 s. Timeout deixa a entrega incerta porque o servidor pode ter aceitado a solicitação. A interface conserva o texto e oferece e-mail direto. A validação local usa respostas interceptadas. [API EmailJS](https://www.emailjs.com/docs/rest-api/send/) · [Resultados de teste](data/test-results.json)

| Superfície | Controle observado |
| --- | --- |
| Configuração e build | O release exige HTTPS e uma decisão explícita de contato. O estágio usa formulário desabilitado. O inventário verifica nomes de arquivos privados, mapas de origem e assinaturas de chaves ou tokens sem reproduzir valores. |
| Busca, filtros, URL e dados | Busca e formulários tratam texto como texto. O catálogo saneia filtros de sessão e Contato só reconhece identificadores cadastrados. Serviços limita o assunto pré-preenchido. |
| Imports e demos | O build filtra material privado. O teste de importação usa uma origem sintética. O pipeline injeta SEO somente na cópia distribuída da demo. |
| Iframes | As prévias têm sandbox, referrer restrito e permissões de script, mesma origem, formulário e popup para compatibilidade com demos. A autorização de origens depende da revisão de cada projeto. |
| Dependências | O alerta baixo de minimatch afetava a cadeia de lint e parser. O override pontual usa 11.0.10. O SDK anterior de EmailJS saiu do manifesto após a adoção do transporte REST. [Advisory](https://github.com/advisories/GHSA-3924-r96c-gp9w) · [Auditoria atual](data/dependency-full-after.json) |

| Cabeçalho | Política de referência local |
| --- | --- |
| MIME e referrer | `X-Content-Type-Options: nosniff`. `Referrer-Policy: strict-origin-when-cross-origin`. O iframe usa `no-referrer`. |
| Permissões | `camera=(), microphone=(), geolocation=()`. |
| Enquadramento | Portfólio com `X-Frame-Options: DENY` e `frame-ancestors 'none'`. Demos com `SAMEORIGIN` e `frame-ancestors 'self'` para manter a prévia interna. |
| CSP | Começar em Report-Only. Autorizar scripts locais e hashes dos scripts inline, CSS local e estilo inline usado pela interface. Fontes locais e `data:`, imagens locais com `data:` e `blob:`, iframes na origem e na HS Imãs, conexões locais e com EmailJS. Limitar base e bloquear object. |
| HSTS | Avaliar com TLS confirmado no host. Iniciar com validade curta e ampliar após verificação. Subdomínios e preload dependem de aprovação específica. |

O primeiro ensaio Report-Only marcou fontes incorporadas em `data:` no CSS. A política revisada autoriza esse esquema em `font-src`. Os hashes devem ser gerados sobre os scripts do build publicado. O host definitivo ainda precisa validar a política, os cabeçalhos de erro e o efeito no cache. [Ensaio inicial](data/host-smoke-first.json) · [Reteste](data/host-smoke.json) · [CSP no MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/CSP)

O bloqueio de cliques repetidos e o timeout controlam a experiência local. O proprietário precisa confirmar a configuração de origem permitida, destinatário fixo, limites e templates com o provedor. [Domínios no EmailJS](https://www.emailjs.com/docs/faq/can-i-add-my-domain-to-allowlist/)
