import { useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { useGsap } from '@/hooks/useGsap'
import { initReveals } from '@/lib/reveals'
import { SectionLabel } from '@/components/ui/ui'
import s from './Capabilities.module.css'

export const CAPABILITIES = [
  { title: 'Web design', description: 'Marketing sites and landing pages, designed to build cleanly in Framer, Webflow or code.' },
  { title: 'UI/UX design', description: 'Flows, wireframes and interfaces that make complex tasks easy to finish.' },
  { title: 'Product design', description: 'From requirements and use cases to a shipped product, its design system and developer handoff.' },
  { title: 'Front-end development', description: 'Framer and Webflow builds, plus AI-assisted front-end prototypes in code.' },
]

/**
 * Capabilities (132:16009) — I7: hovered line opacity 0.35 → 1 (0.3s); the glass preview card moves to the
 * hovered line's y (0.6s expo.out) and its text crossfades. Touch: descriptions inline.
 */
export function Capabilities() {
  const [active, setActive] = useState(0)
  const card = useRef<HTMLDivElement>(null)
  const cardText = useRef<HTMLParagraphElement>(null)
  const rows = useRef<(HTMLLIElement | null)[]>([])

  const ref = useGsap<HTMLElement>((_c, el) => void initReveals(el), [])

  const hover = (i: number) => {
    if (i === active) return
    setActive(i)
    const row = rows.current[i]
    const list = row?.parentElement
    if (!row || !list || !card.current) return
    const y = row.offsetTop + 9
    const reduce = prefersReducedMotion()
    gsap.to(card.current, { y, duration: reduce ? 0.2 : 0.6, ease: 'expo.out', overwrite: 'auto' })
    gsap.fromTo(cardText.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' })
  }

  return (
    <section ref={ref} id="capabilities" className={s.section} data-theme="dark" data-surface aria-labelledby="cap-label">
      <div className={`${s.inner} page-x`}>
        <SectionLabel id="cap-label" data-m="5">Capabilities</SectionLabel>
        <div className={s.listWrap}>
          <ul className={s.list}>
            {CAPABILITIES.map((c, i) => (
              <li
                key={c.title}
                ref={(n) => void (rows.current[i] = n)}
                className={`${s.row} ${active === i ? s.active : ''}`}
                onPointerEnter={() => hover(i)}
                onFocus={() => hover(i)}
                tabIndex={0}
                aria-describedby={`cap-desc-${i}`}
                data-m="fade"
                data-m-delay={i * 0.08}
              >
                <span className={`${s.num} t-caption`}>({String(i + 1).padStart(2, '0')})</span>
                <h3 className={s.title}>{c.title}</h3>
                <p id={`cap-desc-${i}`} className={`${s.inlineDesc} t-body-small`}>{c.description}</p>
              </li>
            ))}
          </ul>
          <div ref={card} className={s.card} aria-hidden="true">
            <p ref={cardText} className="t-body-small">{CAPABILITIES[active].description}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
