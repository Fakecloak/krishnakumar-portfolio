import { createContext, useCallback, useContext, useRef, type ReactNode, type MouseEvent } from 'react'
import { Link, useNavigate, type LinkProps } from 'react-router-dom'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import s from './PageTransition.module.css'

type Ctx = { go: (to: string) => void }
const TransitionCtx = createContext<Ctx>({ go: () => {} })

/**
 * I13 page transition: a cover wipes up from the bottom (yPercent 100 → 0, 0.6s expo.inOut),
 * the route changes underneath, then the cover leaves upward and the new page's H1/M1 runs.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const cover = useRef<HTMLDivElement>(null)
  const busy = useRef(false)

  const go = useCallback(
    (to: string) => {
      if (busy.current) return
      const el = cover.current
      if (!el || prefersReducedMotion()) {
        navigate(to)
        window.scrollTo(0, 0)
        return
      }
      busy.current = true
      gsap
        .timeline({ onComplete: () => void (busy.current = false) })
        .set(el, { yPercent: 100, autoAlpha: 1 })
        .to(el, { yPercent: 0, duration: 0.6, ease: 'expo.inOut' })
        .add(() => {
          navigate(to)
          window.scrollTo(0, 0)
        })
        .to(el, { yPercent: -100, duration: 0.6, ease: 'expo.inOut' }, '+=0.12')
        .set(el, { autoAlpha: 0 })
    },
    [navigate],
  )

  return (
    <TransitionCtx.Provider value={{ go }}>
      {children}
      <div ref={cover} className={s.cover} aria-hidden="true" />
    </TransitionCtx.Provider>
  )
}

export const usePageTransition = () => useContext(TransitionCtx)

/** <Link> that plays the I13 transition for internal route changes. */
export function TransitionLink({ to, onClick, ...rest }: LinkProps & { to: string }) {
  const { go } = usePageTransition()
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    go(to)
  }
  return <Link to={to} onClick={handle} {...rest} />
}
