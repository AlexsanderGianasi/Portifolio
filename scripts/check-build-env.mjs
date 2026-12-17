import { readBuildEnvironment } from './site-environment.ts'

try {
  const { mode, site, email } = readBuildEnvironment()
  console.log(`Build ${mode} · SITE_URL ${site ? 'configurada' : 'ausente'} · contato ${email ? 'habilitado' : 'desabilitado'}`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
