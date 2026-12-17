# Manutenção de conteúdo

- Edite nome público, redes, contatos, currículo e retratos em `src/profile.ts`. Para substituir o PDF, troque o arquivo de `assets/downloads/` ou atualize o caminho.
- Substitua os retratos transparentes em `public/images/profile/`. Atualize as dimensões em `src/profile.ts` e os tamanhos responsivos do `srcSet` quando mudar os nomes dos arquivos.
- Cadastre projetos em `src/portfolio-projects.ts`, com slug único e capa real em `public/images/projects/`. Use `published` para liberar o catálogo e defina `featuredOrder` para os três primeiros destaques. O build gera as páginas de detalhes. O ProspectHub aguarda capa real e destino público.
- Cadastre serviços e planos em `src/commercial.ts`. Os textos institucionais e o FAQ ficam em `src/content.ts`. A Home usa `src/home-content.ts`, e a faixa de tecnologias combina a lista existente com itens adicionais em `src/home-sections.tsx`.
- Configure campanhas reais no array em `src/campaigns.tsx`. Use datas ISO com offset explícito de São Paulo e mantenha a campanha desativada até confirmar termos, valores e links. A seção desaparece fora da vigência.
- Para preparar a publicação, use o perfil `release`, informe `SITE_URL` com o prefixo da hospedagem quando aplicável e valide `dist/`. [Guia de publicação](audits/portfolio-11-6/DEPLOYMENT-GUIDE.md)
