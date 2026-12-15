import MainLayout from './layouts/MainLayout'
import Contact from './pages/Contact'
import Home from './pages/Home'
import Lab from './pages/lab/Lab'
import Projects from './pages/Projects'
import ServicePage from './pages/ServicePage'
import Studio from './pages/Studio'
import Solutions from './pages/Solutions'
import { servicePages } from './pages/services/servicePages'

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const isStudioPage = path === '/studio'
  const service = servicePages[path]
  const page = isStudioPage ? <Studio /> : path === '/soluciones' ? <Solutions /> : path === '/contacto' ? <Contact /> : path === '/proyectos' ? <Projects /> : path === '/lab' ? <Lab /> : service ? <ServicePage key={path} content={service} /> : <Home />
  const pageClass = isStudioPage ? 'studio-layout' : path === '/desarrollo-web' ? 'web-editorial-layout' : path === '/' ? 'home-editorial-layout' : path === '/soluciones' ? 'solutions-editorial-layout' : path === '/lab' ? 'lab-layout' : ''
  return <MainLayout className={`${path === '/lab' ? 'dark-titanium-layout' : 'warm-titanium-layout'} ${pageClass}`.trim()}>
    {page}
  </MainLayout>
}
