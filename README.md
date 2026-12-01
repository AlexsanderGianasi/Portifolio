# Portfólio de Alexsander Gianasi

Portfólio bilíngue em React, TypeScript e Vite, com CSS próprio e ícones Lucide.

## Desenvolvimento

Use Node.js 24 e instale as dependências na raiz do portfólio.

```sh
npm ci
npm run dev
```

Para verificar e abrir a versão de produção:

```sh
npm run lint
npm run build
npm run preview
```

Um único build gera o portfólio e as páginas da Bella Massa e da OdontoFlow em `dist/`. Defina `SITE_URL` antes do build para incluir URLs canônicas, `hreflang` e metadados de compartilhamento do portfólio. Inclua o subdiretório na URL se a hospedagem servir o site abaixo da raiz.

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/`, `/en.html` | Portfólio, projetos em destaque, competências, currículo e contato |
| `/servicos.html`, `/services.html` | Serviços, planos, processo de trabalho e dúvidas frequentes |
| `/projects/padaria/` | Bella Massa com cardápio, galeria e simulação de pedido |
| `/projects/odontoflow/` | OdontoFlow com tratamentos e avaliação simulada |

A vitrine abre os três projetos em novas abas. O HS Imãs abre no [site público](https://www.hsimas.com/).

## Conteúdo e manutenção

- `src/content.ts` reúne os textos institucionais, o FAQ e os links de contato. `src/commercial.ts` centraliza preços em reais, benefícios, planos e mensagens de orçamento.
- Atualize as descrições e os destinos dos cartões em `src/portfolio-projects.ts`. As páginas locais são entradas do Vite e são pré-renderizadas pelo script de build.
- Personalize o cardápio e as fotos da Bella Massa em `projects/padaria/Bakery.tsx`.
- Personalize a marca, os textos, as fotos, as cores, os tratamentos e os horários de exemplo em `projects/odontoflow/clinic.ts`. Preencha os dados da clínica somente após confirmá-los. O WhatsApp aparece como ação separada quando configurado.
- O formulário principal usa a integração EmailJS existente. Os fluxos de pedido da Bella Massa e de agendamento da OdontoFlow são simulações locais.

