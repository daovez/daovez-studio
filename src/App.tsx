import MainLayout from './layouts/MainLayout'
import Contact from './pages/Contact'
import Home from './pages/Home'
import ServicePage from './pages/ServicePage'
import Studio from './pages/Studio'
import { servicePages } from './pages/services/servicePages'

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const isStudioPage = path === '/studio'
  const service = servicePages[path]
  const page = isStudioPage ? <Studio /> : path === '/contacto' ? <Contact /> : service ? <ServicePage key={path} content={service} /> : <Home />
  return <MainLayout className={isStudioPage ? 'studio-layout' : undefined}>
    {page}
  </MainLayout>
}
