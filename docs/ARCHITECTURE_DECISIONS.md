# Decisões de arquitetura

A tabela registra o comportamento comprovado pelo código ou pelas auditorias. A coluna de alternativas explica a comparação feita em retrospecto na 11.4.

| Contexto | Alternativas consideradas | Decisão observada | Consequência e limite |
|---|---|---|---|
| Runtime e hospedagem | Site puramente cliente, SSR permanente ou saída estática | React e Vite com prerender no build. A mesma árvore é hidratada no navegador | Conteúdo e metadados estão no HTML. O build precisa conhecer todas as rotas publicadas |
| Peso do shell | Bundle único ou tela sob demanda | A 11.3 separou Trajetória, Habilidades, Serviços e Contato. O prerender lê o manifesto e escreve os hints | Páginas sem as telas exclusivas transferem menos JS. A ordem e os custos residuais permanecem acompanhados |
| Rotas e idioma | Idioma em store global ou documentos localizados | PT/EN têm documentos e metadados próprios. A URL preserva perspectiva e intenção de Contato | SEO e acesso direto funcionam. Catálogos e textos exigem revisão nos dois idiomas |
| Tema | Client-only ou estado inicial aplicado no HTML | O script inicial segue a preferência salva ou sistema. O store React sincroniza os controles | Evita troca de tema na hidratação. Armazenamento indisponível usa a preferência do sistema |
| Projetos recebidos | Copiar fonte diretamente ou revisar por slug | Scanner somente leitura, fingerprint e registro privado. Rascunhos ficam em revisão local e o build usa catálogo público | A decisão editorial fica rastreável. Um novo export exige revisão e autorização |
| Assets e demos | Migrar demos para o shell ou preservar saídas próprias | OdontoFlow tem entrada Vite. Bella Massa usa export estático independente e derivados WebP com verificação SHA-256 e fallback PNG | As demos conservam ciclo de vida próprio. A raiz não audita as dependências do projeto recebido |
| Motion e acessibilidade | Motor único ou contratos por efeito | CSS, RAF e Web Animations atendem efeitos diferentes. Trajetória combina controlador de capítulos, WebGL progressivo e fallback CSS | Preserva narrativa e movimento reduzido. Há limites de validação de GPU e visibilidade em hardware físico |
| Mascote responsivo | Reposicionar por colisão em JavaScript ou reservar espaço estável | A 11.2 colocou o acionador no header em larguras compactas e manteve a posição fixa em telas amplas | O botão deixa de interceptar cards no recorte testado. O popover e o foco continuam compartilhados |
| Design System | Componentes universais ou primitivas compartilhadas com variantes locais | Tokens semânticos em CSS, flip compartilhado e animação reutilizável, com paletas e layouts específicos por rota | O sistema mantém os contratos de foco e tema sem apagar a identidade das páginas |

[11.0 e 11.1](audits/RELATORIO-CONSOLIDADO-PORTFOLIO-11.md) · [11.2](audits/portfolio-11-2/00-LEIA-ME.md) · [11.3](audits/portfolio-11-3/RELATORIO-CONSOLIDADO-11-3.md) · [11.3.1](audits/portfolio-11-3-1/RELATORIO-CONSOLIDADO-11-3-1.md)
