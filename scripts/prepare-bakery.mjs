import { createHash } from 'node:crypto'
import { cp, readFile, readdir, writeFile } from 'node:fs/promises'

export async function prepareBakery(dist, site) {
  const relativePath = 'projects/padaria'
  const demo = new URL(relativePath + '/', dist)
  const images = new URL('images/', demo)
  const derivatives = new URL('images/projects/bella-massa/optimized/', dist)
  const manifest = new URL('../projects/padaria/optimized-images.json', import.meta.url)
  const entries = JSON.parse(await readFile(manifest, 'utf8'))
  const optimized = new Map()
  await Promise.all(entries.map(async ({ file, sha256 }) => {
    const source = await readFile(new URL(file, images)).catch(error => {
      if (error.code !== 'ENOENT') throw error
      return null
    })
    // A new import keeps its current images until derivatives are regenerated.
    if (!source || createHash('sha256').update(source).digest('hex') !== sha256) return
    const webp = file.replace(/\.png$/, '.webp')
    await cp(new URL(webp, derivatives), new URL(webp, images))
    optimized.set(file, webp)
  }))

  const mount = site && new URL(relativePath, site).pathname
  for (const file of await readdir(demo, { recursive: true })) {
    if (!/\.(?:html|js|txt|css)$/.test(file)) continue
    const path = new URL(file.replaceAll('\\', '/'), demo)
    const content = await readFile(path, 'utf8')
    // The Next export repeats URLs in its HTML, client chunks and serialized route data.
    const mapped = content.replace(/(\/images\/)([a-z\d-]+\.png)\b/g, (reference, prefix, image) =>
      optimized.has(image) ? prefix + optimized.get(image) : reference)
    const mounted = mount && mount !== '/' + relativePath
      ? mapped.replaceAll('/' + relativePath, () => mount)
      : mapped
    const published = file.endsWith('.html') && !/<meta\b[^>]*name=["']robots["']/i.test(mounted)
      ? mounted.replace(/<head(?:\s[^>]*)?>/i, '$&<meta name="robots" content="noindex">')
      : mounted
    if (published !== content) await writeFile(path, published)
  }
}
