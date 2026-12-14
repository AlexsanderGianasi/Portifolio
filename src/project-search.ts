export function normalizeProjectSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ')
}

const textFilters = ['search', 'category', 'technology', 'status', 'kind', 'group'] as const
export const emptyProjectFilters = { search: '', category: '', technology: '', status: '', kind: '', group: '', sort: 'relevance' }

export function readProjectFilters(value: string) {
  const filters = { ...emptyProjectFilters }
  let saved: unknown
  try {
    saved = JSON.parse(value)
  } catch {
    return filters
  }
  if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return filters

  const fields = new Map<string, unknown>(Object.entries(saved))
  for (const key of textFilters) {
    const field = fields.get(key)
    if (typeof field === 'string') filters[key] = field
  }
  const sort = fields.get('sort')
  if (sort === 'newest' || sort === 'oldest') filters.sort = sort
  return filters
}
