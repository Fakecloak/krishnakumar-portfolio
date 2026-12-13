import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { useSurface } from '@/hooks/useSurface'
import { calProps, CAL_LINK } from '@/lib/cal'
import { Img } from '@/components/Img'
import { Icon } from '@/components/Icon'
import s from './BookCallCard.module.css'

/**
 * Book a Call Card (139:2394) — I1: fixed top-right on all pages, Surface Dark/Light follows the section under it
 * (0.3s crossfade), hides when the footer enters (autoAlpha 0, y -16, 0.4s) and returns on scroll up.
 * Mobile: the top-bar "Book a call" pill, same behaviour. Opens the Cal.com pop-up (I3).
 */
export function BookCallCard() {
  const { surface, footer } = useSurface(90)
  const ref = useRef<HTMLDivElement>(null)
  // the Clock Strip above the card scrolls away with the header after ~40px
  const [raised, setRaised] = useState(() => window.scrollY > 40)
  useEffect(() => {
    const on = () => setRaised(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    const reduce = prefersReducedMotion()
    gsap.to(ref.current, {
      autoAlpha: footer ? 0 : 1,
      y: footer && !reduce ? -16 : 0,
      duration: reduce ? 0.2 : 0.4,
      ease: footer ? 'power3.in' : 'expo.out',
      overwrite: 'auto',
    })
  }, [footer])

  return (
    <div ref={ref} className={`${s.wrap} ${raised ? s.raised : ''}`} data-theme={surface} data-intro="nav">
      <a href={`https://cal.com/${CAL_LINK}`} className={s.card} {...calProps} aria-label="Book a call — open for work">
        <span className={s.monogram} aria-hidden="true">
          <Img src="home/book-call-monogram" alt="" sizes="46px" className={s.photo} />
        </span>
        <span className={s.text}>
          <span className="t-title">Book a call</span>
          <span className={`${s.status} t-body-small`}>
            <span className={s.dot} aria-hidden="true" />
            Open for work
          </span>
        </span>
        <Icon name="arrow" size={20} className={s.arrow} />
      </a>
      <a href={`https://cal.com/${CAL_LINK}`} className={`${s.pill} t-label`} {...calProps}>
        <span className={s.avatar} aria-hidden="true">
          <Img src="home/book-call-monogram" alt="" sizes="28px" className={s.photo} />
        </span>
        Book a call
      </a>
    </div>
  )
}
