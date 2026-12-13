import { expect, test } from '@playwright/test'

const projects = [
  { slug: 'hs-imas', title: 'HS Imãs' },
  { slug: 'odontoflow', title: 'OdontoFlow' },
  { slug: 'bella-massa', title: 'Bella Massa' },
]

for (const locale of ['pt', 'en']) {
  for (const colorScheme of ['light', 'dark']) {
    test(`AUD-A11Y-001 · prévias com rótulo, teclado e foco · ${locale}/${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme })
      // Keep the modal and keyboard test independent of the external site's availability.
      await page.route('https://www.hsimas.com/**', route => route.fulfill({ contentType: 'text/html', body: '<button>HS Imãs</button>' }))
      await page.goto(locale === 'pt' ? '/projetos/' : '/en/projects/')
      const action = locale === 'pt' ? 'Interagir' : 'Try it'
      const label = locale === 'pt' ? 'Versão mobile interativa' : 'Interactive mobile preview'
      const closeLabel = locale === 'pt' ? 'Fechar versão mobile' : 'Close mobile preview'

      for (const { slug, title } of projects) {
        const opener = page.locator(`[data-showcase-slug="${slug}"] .showcase-front [aria-haspopup="dialog"]`)
        await opener.press('Enter')
        const project = page.getByRole('dialog', { name: title, exact: true })
        const trigger = project.getByRole('button', { name: `${action} · ${label} · ${title}`, exact: true }).first()
        await expect(trigger).toContainText(action)
        await expect(trigger).toHaveAccessibleName(`${action} · ${label} · ${title}`)
        await trigger.press('Enter')

        const preview = page.getByRole('dialog', { name: `${label} · ${title}`, exact: true })
        const close = preview.getByRole('button', { name: closeLabel, exact: true })
        await expect(preview).toBeVisible()
        await expect.poll(() => preview.evaluate(dialog => dialog.contains(dialog.ownerDocument.activeElement))).toBe(true)
        await expect(preview.locator('iframe')).toBeVisible()
        await close.focus()
        await trigger.evaluate(button => button.focus())
        await expect(close).toBeFocused()
        await page.keyboard.press('Shift+Tab')
        await expect(preview.locator(':focus')).toHaveCount(1)
        await close.press('Escape')
        await expect(preview).toBeHidden()
        await expect(trigger).toBeFocused()
        await expect(project.locator('iframe')).toHaveCount(0)
        await page.keyboard.press('Escape')
        await expect(project).toBeHidden()
        await expect(opener).toBeFocused()
      }
    })
  }

  test(`AUD-A11Y-002 · títulos do catálogo e dos destaques seguem a hierarquia · ${locale}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(locale === 'pt' ? '/projetos/' : '/en/projects/')
    const catalog = page.locator('.showcase-catalog')
    const collection = locale === 'pt' ? 'Projetos do catálogo' : 'Projects in the catalog'
    await expect(catalog.getByRole('heading', { level: 2, name: collection })).toHaveCount(1)
    const headingTags = await catalog.locator('h1, h2, .showcase-front h3').evaluateAll(headings => headings.map(heading => heading.tagName))
    expect(headingTags.slice(0, 5)).toEqual(['H1', 'H2', 'H3', 'H3', 'H3'])
    await page.getByRole('searchbox').fill('projeto inexistente 123')
    await expect(catalog.getByRole('heading', { level: 2, name: collection })).toHaveCount(1)
    await expect(catalog.locator('.empty-results')).toBeVisible()

    await page.goto(locale === 'pt' ? '/' : '/en.html')
    const featured = page.locator('#portfolio')
    const featuredTitle = locale === 'pt' ? 'Projetos em destaque' : 'Featured projects'
    await expect(featured.getByRole('heading', { level: 2, name: featuredTitle })).toHaveCount(1)
    await expect(featured.locator('.project-card h3')).toHaveCount(3)
  })
}
