import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { cue } from '@/lib/intro'
import { ClockStrip } from '@/components/ClockStrip/ClockStrip'
import { Menu } from '@/components/Menu/Menu'
import { TransitionLink } from '@/components/PageTransition/PageTransition'
import s from './Header.module.css'

/** Top bar: logo (top-left, scrolls away), Clock Strip (top-right), fixed Menu Bar (top-centre). H1 0.4s nav fade. */
export function Header() {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (!ref.current) return
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-intro="nav"]')
      if (prefersReducedMotion()) gsap.fromTo(items, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 })
      else gsap.fromTo(items, { y: -16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', stagger: 0.08, delay: cue(0.4) })
    })
    return () => ctx.revert()
  }, [])
  return (
    <header ref={ref} className={s.header} data-theme="dark">
      <div className={`${s.inner} page-x`}>
        <TransitionLink to="/" className={s.logo} aria-label="Krishnakumar K — homepage" data-intro="nav">
          <span className="t-label logo-mark" aria-hidden="true" />
        </TransitionLink>
        <ClockStrip className={s.clock} data-intro="nav" />
      </div>
      <Menu />
    </header>
  )
}
