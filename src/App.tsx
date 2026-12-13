import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ScrollTrigger } from '@/lib/gsap'
import { installImageRefresh } from '@/lib/reveals'
import { scheduleCalPreload } from '@/lib/cal'
import { TransitionProvider } from '@/components/PageTransition/PageTransition'
import { Header } from '@/components/Header/Header'
import { BookCallCard } from '@/components/BookCallCard/BookCallCard'
import { ToastProvider } from '@/components/Toast/Toast'
import { PageLoader } from '@/components/PageLoader/PageLoader'
import { Home } from '@/pages/Home'

// case studies and the 404 load on demand; prefetched once the first page is idle
const loadCaseStudy = () => import('@/pages/CaseStudyPage')
const loadNotFound = () => import('@/pages/NotFound')
const CaseStudyPage = lazy(() => loadCaseStudy().then((m) => ({ default: m.CaseStudyPage })))
const NotFound = lazy(() => loadNotFound().then((m) => ({ default: m.NotFound })))

export function App() {
  const { pathname } = useLocation()

  useEffect(() => installImageRefresh(), [])
  useEffect(() => scheduleCalPreload(), [])
  useEffect(() => {
    const prefetch = () => void loadCaseStudy().catch(() => {})
    const idle = typeof requestIdleCallback === 'function' // Safari < 18 has no idle callbacks
    const id = idle ? requestIdleCallback(prefetch, { timeout: 4000 }) : setTimeout(prefetch, 2500)
    return () => (idle ? cancelIdleCallback(id) : clearTimeout(id))
  }, [])
  useEffect(() => {
    // kill-and-rebuild happens per page via gsap.context; make sure measurements are fresh after route change
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [pathname])

  return (
    <ToastProvider>
      <TransitionProvider>
        <a className="skip-link" href="#main">Skip to content</a>
        <PageLoader />
        <Header />
        <BookCallCard />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work/:slug" element={<CaseStudyPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </TransitionProvider>
    </ToastProvider>
  )
}
