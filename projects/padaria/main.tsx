import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import { Bakery } from './Bakery'
import './styles.css'

const root = document.getElementById('root')
if (root) {
  if (root.dataset.prerendered) hydrateRoot(root, <Bakery />)
  else createRoot(root).render(<Bakery />)
}
