import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import s from './Toast.module.css'

const ToastCtx = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

/** Toast (461:30379) + I14: rises from { y: 24, autoAlpha: 0 } in 0.35s, hides after 2.5s. Bottom-centre, 24px up. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null)
  const [n, setN] = useState(0)
  const show = useCallback((m: string) => {
    setMsg(m)
    setN((x) => x + 1)
  }, [])
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !msg) return
    const reduce = prefersReducedMotion()
    const tl = gsap
      .timeline()
      .fromTo(el, { y: reduce ? 0 : 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: reduce ? 0.2 : 0.35, ease: 'expo.out' })
      .to(el, { y: reduce ? 0 : 24, autoAlpha: 0, duration: reduce ? 0.2 : 0.3, ease: 'power3.in' }, '+=2.5')
    return () => void tl.kill()
  }, [n, msg])

  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div className={s.region} role="status" aria-live="polite">
        <div ref={ref} className={s.toast} style={{ visibility: 'hidden' }}>
          {msg && (
            <>
              <svg className={s.check} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <circle cx="9" cy="9" r="9" fill="currentColor" />
                <path d="M5 9.4 7.8 12.2 13 6.6" fill="none" stroke="var(--color-bg-inverse)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="t-label">{msg}</span>
            </>
          )}
        </div>
      </div>
    </ToastCtx.Provider>
  )
}
