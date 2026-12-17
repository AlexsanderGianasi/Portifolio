import { local } from './commercial'

export const contactPrivacyCopy = {
  purpose: local(
    'Uso os dados do formulário para entender seu pedido e responder por e-mail. Ao enviar, o EmailJS processa os dados e encaminha a mensagem.',
    'I use the information in this form to understand your request and reply by email. When you submit, EmailJS processes the information and delivers the message.',
  ),
  draft: local(
    'Durante o preenchimento, o site mantém o rascunho nesta página. Em caso de dúvida sobre seus dados, ',
    'While you fill it in, this site keeps the draft on the current page. For questions about your data, ',
  ),
  email: local('fale comigo por e-mail', 'email me'),
  unavailable: local('O envio pelo formulário está indisponível. Para continuar,', 'Form delivery is unavailable. To get in touch,'),
  direct: local('O envio pelo formulário está indisponível. Fale comigo pelo WhatsApp ou por e-mail.',
    'Form delivery is unavailable. Contact me on WhatsApp or by email.'),
  directEmail: local('Enviar e-mail', 'Send an email'),
  timeout: local('O envio demorou e o recebimento ficou sem confirmação. Para confirmar,', 'The request took too long to confirm delivery. To check whether it arrived,'),
}
