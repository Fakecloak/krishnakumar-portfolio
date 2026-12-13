import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import s from './RollText.module.css'

/**
 * M7 counter roll / I15 clock digits. Each character sits in a 1em mask; when a character changes
 * the old one goes yPercent 0 → -100 and the new one comes from 100 → 0 (expo.out).
 * Only changed characters animate.
 */
export function RollText({ value, duration = 0.5, className, label }: { value: string; duration?: number; className?: string; label?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const prev = useRef(value)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const before = prev.current
    prev.current = value
    if (before === value || prefersReducedMotion()) return
    const cells = root.querySelectorAll<HTMLSpanElement>('[data-cell]')
    cells.forEach((cell, i) => {
      if (before[i] === value[i]) return
      const oldCh = cell.querySelector<HTMLSpanElement>('[data-old]')!
      const newCh = cell.querySelector<HTMLSpanElement>('[data-new]')!
      oldCh.textContent = before[i] ?? ''
      gsap.fromTo(oldCh, { yPercent: 0 }, { yPercent: -100, duration, ease: 'expo.out' })
      gsap.fromTo(newCh, { yPercent: 100 }, { yPercent: 0, duration, ease: 'expo.out' })
    })
  }, [value, duration])

  return (
    <span ref={ref} className={`${s.root} ${className ?? ''}`} aria-label={label ?? value} role={label ? 'text' : undefined}>
      {value.split('').map((ch, i) => (
        <span key={i} data-cell className={s.cell} aria-hidden="true">
          <span data-new className={s.ch}>{ch === ' ' ? ' ' : ch}</span>
          <span data-old className={`${s.ch} ${s.old}`} />
        </span>
      ))}
    </span>
  )
}
