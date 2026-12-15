import { lazy, Suspense } from 'react'
import Hero from '../components/Hero'

/* The intro (and GSAP) is only downloaded when it will play: first visit of the session,
   decided before first paint in index.html (html.intro-pending). */
const StudioIntro = lazy(() => import('../components/studioIntro/StudioIntro'))
const playIntro = typeof document !== 'undefined' && document.documentElement.classList.contains('intro-pending')

export default function Home() {
  return <>
    <Hero />
    {playIntro && <Suspense fallback={null}><StudioIntro /></Suspense>}
  </>
}
