import { expect, test } from '@playwright/test'

const locales = {
  pt: { contact: '/contato/', services: '/servicos/', download: 'Baixar currículo',
    whatsapp: 'Conversar pelo WhatsApp', privacy: /responder por e-mail.*EmailJS.*rascunho nesta página/i, starting: 'A partir de',
    monthly: '/mês', consultation: 'Sob consulta', quote: 'Sob orçamento' },
  en: { contact: '/en/contact/', services: '/en/services/', download: 'Download résumé',
    whatsapp: 'Chat on WhatsApp', privacy: /reply by email.*EmailJS.*draft on the current page/i, starting: 'Starting at',
    monthly: '/month', consultation: 'By consultation', quote: 'Custom quote' },
}
const amounts = {
  'landing-pages': 597, 'sites-institucionais': 997, 'catalogos-digitais': 497, portfolios: 497, 'lojas-virtuais': 1497,
  agendamento: 997, 'agentes-ia': 'consultation', automacoes: 'consultation',
  'sistemas-personalizados': 'quote', manutencao: 99, odontoflow: 'quote',
}

for (const [locale, labels] of Object.entries(locales)) {
  test(`WhatsApp, currículo, perfis e aviso dos dois formulários · ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(labels.contact)
    const hero = page.locator('.contact-hero-actions')
    const whatsapp = hero.getByRole('link', { name: labels.whatsapp })
    await expect(whatsapp).toBeInViewport()
    await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+$/)
    await expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer')
    const resume = hero.getByRole('link', { name: labels.download })
    const [download] = await Promise.all([page.waitForEvent('download'), resume.click()])
    expect(download.suggestedFilename()).toBe('Alexsander_Gianasi_Curriculo.pdf')
    const pdf = await page.request.get(download.url())
    expect(pdf.ok()).toBe(true)
    expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-')
    for (const [name, address] of [['GitHub', /^https:\/\/github\.com\/[^/]+$/], ['LinkedIn', /^https:\/\/www\.linkedin\.com\/in\/[^/]+\/$/]]) {
      await expect(page.locator('main').getByRole('link', { name: new RegExp(name, 'i') }).first()).toHaveAttribute('href', address)
    }
    for (const route of [labels.contact, labels.services]) {
      await page.goto(route)
      if (route === labels.services) await page.locator('#store-quote-form summary').click()
      const form = page.locator('#contact-form')
      await expect(form.locator('#contact-privacy')).toBeVisible()
      await expect(form.locator('button[type=submit]')).toHaveAccessibleDescription(labels.privacy)
      await expect(form.locator('#contact-privacy a')).toHaveAttribute('href', /^mailto:[^?\s]+$/)
    }
  })

  test(`preços e condições nos cards, diálogos e planos · ${locale}`, async ({ page }) => {
    test.setTimeout(90000)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(labels.services)
    await page.locator('.store-expand-button').click()
    const cards = page.locator('.store-card')
    const money = amount => new Intl.NumberFormat('pt-BR', {
      style: 'currency', currency: 'BRL', maximumFractionDigits: 0,
    }).format(amount).replace(/\s+/g, ' ')
    const standard = content => content.replace(/\s+/g, ' ').trim()
    await expect(cards).toHaveCount(Object.keys(amounts).length)
    for (const card of await cards.all()) {
      const opener = card.locator('.showcase-front [aria-haspopup="dialog"]')
      const slug = (await opener.getAttribute('href')).split('/').filter(Boolean).at(-1)
      const amount = amounts[slug]
      expect(amount).toBeDefined()
      const displayed = typeof amount === 'number' ? money(amount) : labels[amount]
      const front = standard(await card.locator('.showcase-front .store-price').textContent())
      const back = standard(await card.locator('.showcase-back .store-price').textContent())
      expect(front).toContain(displayed)
      expect(back).toBe(front)
      if (typeof amount === 'number') expect(front).toContain(labels.starting)
      if (slug === 'manutencao') expect(front).toContain(labels.monthly)
      await opener.press('Enter')
      const dialog = page.locator('.service-expanded')
      await expect(dialog).toBeVisible()
      expect(standard(await dialog.locator('.store-price').textContent())).toBe(front)
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
    }
    const plans = [[1290, 199], [1690, 300], [2990, 599]]
    await expect(page.locator('.store-plan')).toHaveCount(plans.length)
    await page.locator('.store-comparison summary').click()
    for (const [index, amounts] of plans.entries()) {
      const price = standard(await page.locator('.store-plan-prices').nth(index).innerText())
      const comparison = standard(await page.locator('.store-comparison tbody tr').nth(index).innerText())
      for (const amount of amounts) {
        expect(price).toContain(money(amount))
        expect(comparison).toContain(money(amount))
      }
    }
  })
}
