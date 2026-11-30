# Portfólio de Alexsander Gianasi

Portfólio bilíngue em React, TypeScript e Vite, com CSS próprio e ícones Lucide. A página inicial é em português e a versão em inglês fica em `en.html`.

## Desenvolvimento

Use Node.js 24. A Bella Massa é o projeto Next.js existente em `projects/Projeto-Padaria`, com repositório e dependências próprios. Mantenha esse checkout nessa pasta. Se estiver preparando outro workspace, obtenha-o do [repositório da Bella Massa](https://github.com/AlexsanderGianasi/Projeto-Padaria) e leve também as alterações de integração feitas naquele checkout.

```sh
npm ci
npm ci --prefix projects/Projeto-Padaria
npm run dev
npm run lint
npm run build
npm run preview
```

O build valida o TypeScript, gera o HTML das páginas e exporta a Bella Massa para `dist/projects/padaria/`. A prévia de produção já serve todas as rotas. Durante o desenvolvimento, execute `npm run dev:bakery` em um segundo terminal para ativar a rota da padaria no Vite.

Defina `SITE_URL` antes do build para gerar URLs canônicas, `hreflang` e metadados de compartilhamento. Inclua o subdiretório na URL se a hospedagem servir o portfólio abaixo da raiz. O export da Bella Massa usa essa mesma base.

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/`, `/en.html` | Portfólio, serviços, vitrine, planos, FAQ e contato |
| `/projects/padaria/` | Bella Massa, projeto Next.js existente |
| `/projects/barber-studio/`, `/projects/beauty-concept/`, `/projects/ink-studio/` | Serviços, galeria, equipe e solicitação simulada |
| `/projects/odonto-prime/`, `/projects/essence-beauty/`, `/projects/torque-garage/` | Modelos institucionais com solicitações simuladas |
| `/projects/sacred-store/`, `/projects/urban-wear/` | Catálogos com pesquisa, filtros e pedido simulado |
| `/projects/smart-agenda/` | Agendamento e administração demonstrativos no navegador |

O HS Imãs abre no site público já existente. Adicione `?lang=en` às nove rotas novas para abrir a versão em inglês. A Bella Massa original está em português.

## Conteúdo e manutenção

- `src/content.ts` reúne os textos institucionais, o FAQ e os links de contato. `src/commercial.ts` centraliza preços em reais, benefícios, planos e mensagens de orçamento.
- Para adicionar um projeto externo ou pessoal, inclua uma entrada em `src/portfolio-projects.ts` com textos nos dois idiomas, categorias, imagem e status `real`, `personal`, `demo` ou `development`. O build copia imagens referenciadas em `./assets/img/`. O repositório de código é opcional.
- Para adicionar um modelo reutilizando os componentes, inclua sua configuração em `src/demos/data.ts`, crie `projects/<slug>/index.html` seguindo um modelo existente e coloque as fotos WebP em `public/demo-media/<slug>/`. A vitrine e a pré-renderização incluem o novo modelo a partir da configuração.
- Os temas comerciais estão em `src/demos/styles.css`. O design system do portfólio está em `src/styles.css`. As fotos dos modelos são ilustrativas.
- Os CTAs do portfólio usam o WhatsApp profissional confirmado. O formulário principal usa a integração EmailJS existente. Os pedidos e formulários dos modelos são locais e usam dados fictícios. A Smart Agenda salva seus dados neste navegador, sem contas ou pagamentos.

