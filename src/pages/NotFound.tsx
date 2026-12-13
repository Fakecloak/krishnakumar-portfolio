import { useEffect } from 'react'
import { initReveals } from '@/lib/reveals'
import { useGsap } from '@/hooks/useGsap'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { TransitionLink } from '@/components/PageTransition/PageTransition'
import { pillClassName } from '@/components/ui/ui'
import s from './NotFound.module.css'

/** 404 (desktop 462:31785, mobile 467:39203). Motion: M1 · M2 · I13. */
export function NotFound() {
  useDocumentMeta({
    title: 'Page not found — Krishnakumar K',
    description: 'This page doesn’t exist. Head back to the homepage to see the work of Krishnakumar K, web & product designer.',
    path: window.location.pathname,
  })

  // keep it out of search results; the mobile top bar drops the Book a call pill on this page
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    document.documentElement.classList.add('page-404')
    return () => {
      meta.remove()
      document.documentElement.classList.remove('page-404')
    }
  }, [])

  const ref = useGsap<HTMLElement>((_c, root) => void initReveals(root), [])

  return (
    <main ref={ref} id="main" className={`${s.page} page-x`} data-theme="dark" data-surface>
      <div className={s.content}>
        <p className={s.code} aria-hidden="true" data-m="1" data-m-immediate="">404</p>
        <h1 className={`${s.title} t-display-l`} data-m="1" data-m-immediate="" data-m-delay="0.15">
          This page doesn’t exist.
        </h1>
        <p className={`${s.body} t-body muted`} data-m="2" data-m-immediate="" data-m-delay="0.35">
          The link may be old or mistyped. Head back to the homepage to see my work.
        </p>
        <TransitionLink to="/" className={`${pillClassName} t-label ${s.cta}`} data-m="fade" data-m-immediate="" data-m-delay="0.5">
          Back to homepage
        </TransitionLink>
      </div>
    </main>
  )
}
