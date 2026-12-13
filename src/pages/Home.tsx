import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { scrollToId } from '@/lib/scrollTo'
import { CursorPillProvider } from '@/components/CursorPill/CursorPill'
import { Hero } from '@/sections/home/Hero/Hero'
import { Introduction } from '@/sections/home/Introduction/Introduction'
import { FeaturedWorks } from '@/sections/home/FeaturedWorks/FeaturedWorks'
import { LatestCaseStudies } from '@/sections/home/LatestCaseStudies/LatestCaseStudies'
import { Capabilities } from '@/sections/home/Capabilities/Capabilities'
import { Footer } from '@/components/Footer/Footer'
import { FeaturedPanel } from '@/components/FeaturedPanel/FeaturedPanel'

/** Homepage (142:2588 desktop / 465:36723 mobile). Every size keeps the desktop order (the mobile frame swaps
 *  Featured works and Latest case studies; the owner asked for the desktop order everywhere). */
export function Home() {
  useDocumentMeta({
    title: 'Krishnakumar K — Web & Product Designer',
    description: 'Krishnakumar K designs clear websites and products for complex work. Web & product designer at Lil Big Things, based in India.',
    path: '/',
  })
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = hash.slice(1)
    const t = window.setTimeout(() => scrollToId(id), 400)
    return () => window.clearTimeout(t)
  }, [hash])

  return (
    <CursorPillProvider>
      <main id="main" className="home">
        <Hero />
        <Introduction />
        <FeaturedWorks />
        <LatestCaseStudies />
        <Capabilities />
      </main>
      <Footer />
      <FeaturedPanel />
    </CursorPillProvider>
  )
}
