import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import { OdontoFlow } from './OdontoFlow'
import './styles.css'

const root = document.getElementById('root')
if (root) {
  if (root.dataset.prerendered) hydrateRoot(root, <OdontoFlow />)
  else createRoot(root).render(<OdontoFlow />)
}
