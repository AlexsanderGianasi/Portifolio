type EmailConfig = { serviceId: string; templateId: string; publicKey: string }

declare const __PORTFOLIO_EMAIL__: EmailConfig | null

export async function deliverContact(fields: Record<string, string>) {
  const config = __PORTFOLIO_EMAIL__
  if (!config) return 'unavailable'

  const deadline = AbortSignal.timeout(12_000)
  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: config.serviceId,
        template_id: config.templateId,
        user_id: config.publicKey,
        template_params: fields,
      }),
      signal: deadline,
    })
    return response.ok ? 'sent' : 'error'
  } catch {
    return deadline.aborted ? 'timeout' : 'error'
  }
}
