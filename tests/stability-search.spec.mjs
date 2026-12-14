import { expect, test } from '@playwright/test'

for (const locale of ['pt', 'en']) {
  test(`AUD-FUN-001 · catálogo normaliza consultas e mantém filtros e ordenação · ${locale}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(locale === 'pt' ? '/projetos/' : '/en/projects/')
    const search = page.getByRole('searchbox')
    const visibleTitles = page.locator('.showcase-front h3')
    const counter = page.locator('.filter-results')
    for (const query of ['HS Imãs', 'HS Imas', 'hs imas', 'HS IMAS', 'imãs', 'imas', '  HS     IMAS  ', 'HS Ima\u0303s']) {
      await search.fill(query)
      await expect(visibleTitles).toHaveText(['HS Imãs'])
      await expect(counter).toHaveText(locale === 'pt' ? '1 projeto exibido' : '1 project shown')
    }

    await search.fill('OdontoFlow')
    await expect(visibleTitles).toHaveText(['OdontoFlow'])
    await search.fill(' Bella Massa ')
    await expect(visibleTitles).toHaveText(['Bella Massa'])
    await search.fill('texto inexistente 123')
    await expect(visibleTitles).toHaveCount(0)
    await expect(counter).toHaveText(locale === 'pt' ? '0 projetos exibidos' : '0 projects shown')
    await expect(page.locator('.empty-results')).toBeVisible()

    await search.fill('')
    await expect(visibleTitles).toHaveText(['HS Imãs', 'OdontoFlow', 'Bella Massa'])
    await search.fill('React')
    await expect(visibleTitles).toHaveText(['OdontoFlow', 'Bella Massa'])
    await page.getByLabel(locale === 'pt' ? 'Ordenar' : 'Sort').selectOption('oldest')
    await expect(visibleTitles).toHaveText(['Bella Massa', 'OdontoFlow'])
    await page.getByRole('button', { name: locale === 'pt' ? 'IA & Automação' : 'AI & Automation', exact: true }).click()
    await expect(visibleTitles).toHaveText(['OdontoFlow'])
    await expect(counter).toHaveText(locale === 'pt' ? '1 projeto exibido' : '1 project shown')
  })
}

test('o catálogo recupera filtros de sessão com tipos inválidos', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    sessionStorage.setItem('portfolio-project-filters-pt', JSON.stringify({ search: 8, technology: 'React' }))
  })
  await page.goto('/projetos/')
  await expect(page.locator('.showcase-front h3')).toHaveText(['OdontoFlow', 'Bella Massa'])
  await expect(page.getByRole('searchbox')).toHaveValue('')
  expect(errors).toEqual([])
})
