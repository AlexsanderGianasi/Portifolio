# SEO e publicação

Os 58 caminhos abertos exibiram título, descrição e um h1. A maioria das entradas do portfólio chega pré-renderizada, com idioma e conteúdo primário. Há Schema.org de pessoa, casos e trajetória. A página de erro e a configuração do destino final exigem atenção específica.

| Verificação | Build local padrão | Build isolado com SITE_URL |
|---|---|---|
| Canônica, hreflang e og:image absoluto | Ausentes | Presentes em Home, Contato, Trajetória, Serviços e casos examinados |
| Sitemap | Ausente | 50 entradas, sem aliases de Serviços e 404 |
| Aliases | /servicos.html e /services.html retornam 200 | Canônicas apontam às rotas preferidas |
| 404 | URL desconhecida retorna 404. Na versão EN o preview serviu conteúdo PT | O arquivo EN existe. Seleção de fallback e status dependem do host |
| Robots | Arquivo presente | Sitemap absoluto anunciado |
| Demos | Entradas independentes | Padaria preserva o prefixo de subdiretório. As duas demos ficam fora das 50 entradas |

A URL de teste foi example.invalid/portfolio, usada exclusivamente para gerar HTML local. A publicação ainda precisa confirmar domínio definitivo, hreflang recíproco, previews sociais e HTTP real. Lighthouse SEO local não verifica as condições finais no host. [Cabeças configuradas](data/configured-seo.json) · [Inventário padrão](data/routes.json) · [Gerador](../../../scripts/render.mjs)
