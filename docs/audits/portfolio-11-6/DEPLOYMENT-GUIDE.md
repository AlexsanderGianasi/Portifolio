# Guia de publicação

O currículo aponta para `https://alexgianasi.com/`. Em 16 de dezembro de 2026, o endereço respondeu por HTTPS com cabeçalho LiteSpeed. O site servido retornou 404 para o sitemap. A conta, o document root e as regras disponíveis na hospedagem precisam de confirmação do proprietário. [Consultas HTTP](data/external-links.json)

| Perfil | SITE_URL | Contato e indexação |
| --- | --- | --- |
| `local`, padrão | Ausente | Formulário desabilitado sem configuração pública. HTML com noindex. |
| `test` | Opcional. Use URL reservada para simulações | IDs sintéticos. HTML com noindex. |
| `staging` | HTTPS e prefixo real do ambiente | Formulário desabilitado. HTML com noindex e sem sitemap. |
| `release` | HTTPS e domínio público com prefixo opcional | Trio público do EmailJS ou `PORTFOLIO_CONTACT=off` explícito. Sitemap e metadados indexáveis. |

Use Node 24 e pnpm 12.23.0. Configure `PORTFOLIO_BUILD`, `SITE_URL` e `PORTFOLIO_CONTACT` no ambiente do processo. Forneça os IDs públicos `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` e `VITE_EMAILJS_PUBLIC_KEY` no ambiente do build ou no arquivo de ambiente do Vite. O préflight valida os valores e registra apenas se estiverem presentes. O pipeline abaixo assume que a suíte de navegador roda sobre o build de teste, com os POSTs interceptados. [Inventário](data/environment-inventory.json)

```powershell
pnpm install --frozen-lockfile
$env:PORTFOLIO_BUILD = 'test'
pnpm lint
pnpm typecheck
pnpm build
pnpm test:unit
pnpm test:projects
pnpm test:e2e --workers=2 --retries=0
```

Para staging, prefira acesso autenticado no host. Acrescente `X-Robots-Tag: noindex` aos recursos estáticos. Se o staging estiver acessível, o rastreador precisa conseguir ler o noindex. Alinhe a montagem e `SITE_URL` quando servir de um prefixo. O `/robots.txt` da origem deve anunciar o sitemap do prefixo na produção. [Google Search Central](https://developers.google.com/search/docs/crawling-indexing/block-indexing)

| Hospedagem | Compatibilidade a confirmar |
| --- | --- |
| LiteSpeed ou Apache | Servir `dist/`. Confirmar módulos ou diretivas para aliases, documentos de erro, cabeçalhos e compressão. Configurar fallback localizado com status 404 e preservação da URL. [Documentos de erro Apache](https://httpd.apache.org/docs/2.4/custom-error.html) |
| Netlify | Configurar regras estáticas e fallback PT/EN com status 404, respeitando a precedência de arquivos existentes. [Redirecionamentos](https://docs.netlify.com/manage/routing/redirects/redirect-options/) |
| Cloudflare Pages | O serviço usa o 404 mais próximo e normaliza caminhos HTML. Verificar a URL efetiva de `/en.html` e sua convergência com o sitemap. [Páginas e respostas](https://developers.cloudflare.com/pages/configuration/serving-pages/) |

Priorize arquivos reais. Redirecione `/index.html` para `/`, `/en` e `/en/` para `/en.html`, e `/servicos.html` e `/services.html` para seus diretórios localizados. Diretórios sem barra e `index.html` explícito devem convergir para rotas com barra. Preserve a query. Devolva 404 para recursos ausentes e sirva `/en/404.html` sob `/en/` ou `/404.html` em PT. Sirva erros com a base de assets da montagem. [Ensaios HTTP](data/host-smoke.json)

| Conteúdo | Cache proposto |
| --- | --- |
| HTML, sitemap, robots e arquivos com URL estável | Revalidar. Disponibilizar os assets antes de trocar a versão do HTML. |
| JS, CSS e fontes com hash sob `/assets/` | `public, max-age=31536000, immutable`. |
| Demos com URLs estáveis | Revalidar a menos que o fingerprint do caminho esteja confirmado. |
| Erros 404 | `no-store` durante publicação e verificação. |

Negocie Brotli ou gzip para HTML, JS, CSS e XML, com `Vary: Accept-Encoding`. Confira MIME e UTF-8 nos formatos textuais. Aplique a política de cabeçalhos por escopo após o smoke do host. [Segurança](SECURITY-REPORT.md) · [Manifesto](data/build-validation.json)

Use um smoke HTTP periódico de baixo volume para status, sitemap, MIME e ID da versão. Logs do servidor podem conter IP e URL e dependem de retenção e acesso definidos. Reprodução sintética de erros de JavaScript, verificação da caixa EmailJS após envio autorizado e medições locais de performance cobrem os fluxos principais sem rastreamento no navegador.
