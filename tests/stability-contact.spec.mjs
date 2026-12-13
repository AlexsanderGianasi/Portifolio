import { expect, test } from '@playwright/test'

const services = [
  ['landing-pages', 'Landing Pages', 'Landing Pages'],
  ['sites-institucionais', 'Sites Institucionais', 'Company Websites'],
  ['catalogos-digitais', 'Catálogos Digitais', 'Digital Catalogs'],
  ['portfolios', 'Portfólios Profissionais', 'Professional Portfolios'],
  ['lojas-virtuais', 'Lojas Virtuais', 'Online Stores'],
  ['agendamento', 'Sistemas de Agendamento', 'Booking Systems'],
  ['agentes-ia', 'Agentes de Inteligência Artificial', 'AI Agents'],
  ['automacoes', 'Automações Empresariais', 'Business Automation'],
  ['sistemas-personalizados', 'Sistemas Personalizados', 'Custom Systems'],
  ['manutencao', 'Manutenção de Sites', 'Website Maintenance'],
  ['odontoflow', 'OdontoFlow', 'OdontoFlow'],
]

const plans = [
  ['essential', 'Essencial', 'Essential'],
  ['professional', 'Profissional', 'Professional'],
  ['custom', 'Personalizado', 'Custom'],
]

const contactPaths = { pt: '/contato/', en: '/en/contact/' }
const storePaths = { pt: '/servicos/', en: '/en/services/' }
const serviceLink = { pt: 'Conversar sobre este serviço', en: 'Discuss this service' }
const planLink = { pt: 'Conversar sobre este plano', en: 'Discuss this plan' }
const expectContext = async (page, locale, key, slug, label) => {
  await expect(page).toHaveURL(url => url.pathname === contactPaths[locale] && url.hash === '#contact-form'
    && url.searchParams.get('reason') === 'quote' && url.searchParams.get(key) === slug)
  await expect(page.locator('#contact-service')).toHaveValue(label)
}

for (const locale of ['pt', 'en']) {
  const alternate = locale === 'pt' ? 'en' : 'pt'
  const source = locale === 'pt' ? 1 : 2
  const target = locale === 'pt' ? 2 : 1

  test(`AUD-I18N-001 · orçamentos dos 11 serviços via links reais · ${locale} → ${alternate}`, async ({ page }) => {
    test.setTimeout(90000)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const switcher = page.locator('.header-actions .language')
    for (const service of services) {
      const [slug] = service
      await test.step(slug, async () => {
        await page.goto(`${storePaths[locale]}${slug}/`)
        await page.getByRole('link', { name: serviceLink[locale], exact: true }).click()
        await expectContext(page, locale, 'service', slug, service[source])
        await switcher.click()
        await expectContext(page, alternate, 'service', slug, service[target])
      })
    }
  })

  test(`AUD-I18N-001 · os três planos preservam assunto e histórico · ${locale} → ${alternate}`, async ({ page }) => {
    test.setTimeout(60000)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const plan of plans) {
      const [slug] = plan
      await test.step(slug, async () => {
        await page.goto(storePaths[locale])
        await page.locator('.store-plan').filter({ has: page.getByRole('heading', { name: plan[source], exact: true }) })
          .getByRole('link', { name: planLink[locale], exact: true }).click()
        await expectContext(page, locale, 'plan', slug, plan[source])
        await page.locator('.header-actions .language').click()
        await expectContext(page, alternate, 'plan', slug, plan[target])
        await page.reload()
        await expectContext(page, alternate, 'plan', slug, plan[target])
        await page.goBack()
        await expectContext(page, locale, 'plan', slug, plan[source])
        await page.goForward()
        await expectContext(page, alternate, 'plan', slug, plan[target])
      })
    }
  })
}

test('AUD-I18N-001 · links legados, referências de projeto e validação de parâmetros', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const switcher = page.locator('.header-actions .language')
  await page.goto('/contato/?reason=quote&subject=Essencial&utm_source=example&email=someone%40example.invalid#contact-form')
  await expect(page.locator('#contact-service')).toHaveValue('Essencial')
  await switcher.click()
  await expectContext(page, 'en', 'plan', 'essential', 'Essential')
  expect(new URL(page.url()).searchParams.has('utm_source')).toBe(false)
  expect(new URL(page.url()).searchParams.has('email')).toBe(false)

  await page.goto('/en/contact/?reason=quote&subject=HS+Im%C3%A3s#contact-options')
  await expect(page.locator('#contact-service')).toHaveValue('HS Imãs')
  await switcher.click()
  await expect(page).toHaveURL(url => url.pathname === '/contato/' && url.searchParams.get('project') === 'hs-imas' && url.hash === '#contact-options')
  await expect(page.locator('#contact-service')).toHaveValue('HS Imãs')

  await page.goto('/contato/?reason=quote&plan=unknown&subject=private%40example.invalid#bad')
  await expect(page.locator('#contact-service')).toHaveValue('')
  await switcher.click()
  await expect(page).toHaveURL('/en/contact/?reason=quote#contact-form')

  await page.goto('/contato/?reason=unknown&plan=essential#contact-options')
  await switcher.click()
  await expect(page).toHaveURL('/en/contact/#contact-options')
})

test('AUD-I18N-001 · intenção profissional e outros assuntos sem copiar dados digitados', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const switcher = page.locator('.header-actions .language')
  const intent = page.locator('.contact-intents')
  const form = page.locator('#contact-form')
  await page.goto('/contato/?reason=opportunity#contact-form')
  await expect(intent.locator('input[value="work"]')).toBeChecked()
  await form.locator('[name="name"]').fill('Nome de teste')
  await form.locator('[name="email"]').fill('someone@example.invalid')
  await form.locator('[name="subject"]').fill('Assunto particular')
  await form.locator('textarea').fill('Mensagem particular')
  await switcher.click()
  await expect(page).toHaveURL('/en/contact/?reason=opportunity#contact-form')
  await expect(intent.locator('input[value="work"]')).toBeChecked()
  await expect(form.locator('[name="subject"]')).toHaveValue('')
  await expect(form.locator('[name="email"]')).toHaveValue('')
  await intent.locator('input[value="other"]').check()
  await switcher.click()
  await expect(page).toHaveURL('/contato/?reason=other#contact-form')
  await expect(intent.locator('input[value="other"]')).toBeChecked()
  await intent.locator('input[value="project"]').check()
  await page.locator('#contact-service').selectOption('Profissional')
  await switcher.click()
  await expectContext(page, 'en', 'plan', 'professional', 'Professional')
})
