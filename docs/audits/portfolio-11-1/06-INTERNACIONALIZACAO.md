# Internacionalização e contexto de contato

O motivo vem da lista existente de intenções. Serviços, planos e projetos usam seus identificadores estáveis. O formulário traduz o assunto a partir dos cadastros e o alternador reaproveita a intenção pública selecionada. A âncora do formulário ou das opções de contato permanece na URL quando já está selecionada.

| Origem | PT | EN |
|---|---|---|
| Plano Essencial | `/contato/?reason=quote&plan=essential&subject=Essencial#contact-form` | `/en/contact/?reason=quote&plan=essential&subject=Essential#contact-form` |
| Plano Profissional | `plan=professional` · Profissional | `plan=professional` · Professional |
| Plano Personalizado | `plan=custom` · Personalizado | `plan=custom` · Custom |
| Serviços e projetos | `service` ou `project` com slug do cadastro | Mesmo slug e assunto exibido no idioma de destino |
| Contato profissional e outros assuntos | Motivo selecionado | Mesmo identificador e rótulo traduzido |

A leitura também reconhece `reason=quote&subject=Essencial` como link antigo. Identificadores desconhecidos e parâmetros que não descrevem um contexto conhecido são descartados na troca de idioma. Nome, e-mail e mensagem digitados nunca são incorporados ao link.

Os testes acionaram os links dos 11 serviços e três planos diretamente nos fluxos originais, em ambos os idiomas. Abrangem acesso direto, reload, Voltar, Avançar, parâmetros legados ou inválidos, projeto, contato profissional e outros assuntos. Nenhuma mensagem de teste foi enviada. [Casos do formulário](../../../tests/stability-contact.spec.mjs) · [Contato PT](evidence/after/contact-pt.png) · [Contato EN](evidence/after/contact-en.png)

Em endereços inexistentes, o prefixo `/en/` define a versão inglesa no dev e no preview. A troca entre PT e EN leva ao caminho ausente correspondente, com parâmetros e fragmento preservados. [Navegação e 404](04-NAVEGACAO-CROSS-BROWSER.md)
