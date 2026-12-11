import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Studio from './pages/Studio'

export default function App() {
  const isStudioPage = window.location.pathname.replace(/\/+$/, '') === '/studio'
  return <MainLayout className={isStudioPage ? 'studio-layout' : undefined}>
    {isStudioPage ? <Studio /> : <Home />}
  </MainLayout>
}
