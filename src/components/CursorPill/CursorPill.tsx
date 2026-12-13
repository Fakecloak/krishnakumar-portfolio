import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { gsap, MQ } from '@/lib/gsap'
import { Icon } from '@/components/Icon'
import s from './CursorPill.module.css'

type Api = { show: (label: string) => void; hide: () => void; press: () => void }
const Ctx = createContext<Api>({ show() {}, hide() {}, press() {} })

/**
 * I4 View pill: one fixed pill that follows the pointer over project images
 * (gsap.quickTo x/y 0.45s power3), scales 0 → 1 on enter and 1 → 0 on leave (0.3s).
 * Pointer-fine devices only; touch layouts render a static pill inside the card instead (<StaticViewPill>).
 */
export function CursorPillProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('View project')
  const xTo = useRef<((v: number) => void) | null>(null)
  const yTo = useRef<((v: number) => void) | null>(null)
  const enabled = useRef(false)

  useLayoutEffect(() => {
    const el = ref.current!
    // below 1024px the cards carry their own pill instead (CursorPill.module.css .static)
    const mq = window.matchMedia(`${MQ.hover} and (min-width: 1024px)`)
    enabled.current = mq.matches
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 })
    xTo.current = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' })
    yTo.current = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' })
    const move = (e: PointerEvent) => {
      xTo.current?.(e.clientX)
      yTo.current?.(e.clientY)
    }
    const onMq = () => (enabled.current = mq.matches)
    window.addEventListener('pointermove', move, { passive: true })
    mq.addEventListener('change', onMq)
    return () => {
      window.removeEventListener('pointermove', move)
      mq.removeEventListener('change', onMq)
    }
  }, [])

  const show = useCallback((l: string) => {
    if (!enabled.current) return
    setLabel(l)
    gsap.to(ref.current, { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'expo.out', overwrite: 'auto' })
  }, [])
  const hide = useCallback(() => {
    gsap.to(ref.current, { scale: 0, autoAlpha: 0, duration: 0.3, ease: 'power3.in', overwrite: 'auto' })
  }, [])
  const press = useCallback(() => {
    gsap.fromTo(ref.current, { scale: 0.9 }, { scale: 1, duration: 0.3, ease: 'expo.out' })
  }, [])
  const api = useMemo(() => ({ show, hide, press }), [show, hide, press])

  return (
    <Ctx.Provider value={api}>
      {children}
      <div ref={ref} className={s.pill} aria-hidden="true" data-theme="dark">
        <span className="t-label">{label}</span>
        <span className={s.circle}>
          <Icon name="arrow" size={14} />
        </span>
      </div>
    </Ctx.Provider>
  )
}

export const useCursorPill = () => useContext(Ctx)

/** Pointer handlers to spread on an image area. */
export function useCursorTarget(label: string) {
  const { show, hide, press } = useCursorPill()
  return useMemo(
    () => ({ onPointerEnter: () => show(label), onPointerLeave: hide, onPointerDown: press }),
    [label, show, hide, press],
  )
}

/** Static pill for touch / no-hover devices (sits bottom-right of the card) — purely visual. */
export function StaticViewPill({ label, className = '' }: { label: string; className?: string }) {
  return (
    <span className={`${s.pill} ${s.static} ${className}`} data-theme="dark" aria-hidden="true">
      <span className="t-label">{label}</span>
      <span className={s.circle}>
        <Icon name="arrow" size={14} />
      </span>
    </span>
  )
}
