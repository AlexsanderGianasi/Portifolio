# Pendências e próxima fase

1. **Safari em iPhone físico.** Repetir o fluxo Contato a partir da Home e da Trajetória, links de âncora, submenus, toque fora, currículo e interação rápida. Registrar modelo, versão do sistema e vídeo. A emulação iPhone 13 em WebKit aprovou os casos exercitados.
2. **404 na hospedagem definitiva.** Confirmar que `/endereco-ausente/` recebe `404.html`, que `/en/unknown-audit/` recebe `en/404.html` e que ambos respondem HTTP 404 mantendo a URL. Repetir com consulta, fragmento, reload, skip link e link para a Home. Os servidores dev e preview já passaram nesses casos.
3. **Validação manual adicional.** Leitores de tela em aparelhos físicos e envio real via EmailJS ficaram fora da execução. A suíte de regressão usou interceptação no teste de envio.

Responsividade, sobreposição do mascote e `AUD-PERF-001` continuam no backlog 11.0. Esta entrega conclui a implementação do recorte 11.1. A próxima fase depende da aprovação do proprietário. [Plano da auditoria original](../portfolio-11/19-PLANO-DE-CORRECOES.md)
