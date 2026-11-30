import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/space-grotesk/wght.css'
import { App } from './App'
import './styles.css'

const root = document.getElementById('root')
const locale = document.documentElement.lang === 'en' ? 'en' : 'pt'

if (root) {
  const app = <App locale={locale} />
  if (root.dataset.prerendered) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
