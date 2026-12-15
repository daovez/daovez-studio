import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './finishes.css'
import './pages/services/webEditorial.css'
import './components/heroCinema/homeEditorial.css'
import './pages/solutionsEditorial.css'
import './themeComponents.css'

// Match the pre-paint route theme, including restored and trailing-slash URLs.
document.documentElement.dataset.theme = window.location.pathname.replace(/\/+$/, '') === '/lab' ? 'dark' : 'warm'
document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--page-bg').trim())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
