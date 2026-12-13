import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, MQ } from '@/lib/gsap'
import { useGsap } from '@/hooks/useGsap'
import { initReveals } from '@/lib/reveals'
import { FEATURED } from '@/data/projects'
import { useProjectPanel } from '@/hooks/useProjectPanel'
import { useCursorTarget, StaticViewPill } from '@/components/CursorPill/CursorPill'
import { SectionLabel } from '@/components/ui/ui'
import { Img } from '@/components/Img'
import s from './FeaturedWorks.module.css'

const ACTIVE = { filter: 'grayscale(0) blur(0px)', autoAlpha: 1, scale: 1 }
const IDLE = { filter: 'grayscale(1) blur(4px)', autoAlpha: 0.4, scale: 0.96 }

/**
 * Featured works (I6, Shortcut reference): sticky left text, images scroll on the right.
 * The image in the active band is full colour/sharp/scale 1; others grey, blurred, 0.4, 0.96.
 * Left text swaps: outgoing fades to 15% grey and moves up; incoming rises in.
 */
export function FeaturedWorks() {
  const { open } = useProjectPanel()
  const cursor = useCursorTarget('View project')
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  const root = useGsap<HTMLElement>((_ctx, el) => {
    initReveals(el)
    const mm = gsap.matchMedia()
    mm.add({ desktop: MQ.desktop, motion: MQ.motionOK }, (c) => {
      const { desktop, motion } = c.conditions as Record<string, boolean>
      const figs = gsap.utils.toArray<HTMLElement>('[data-fw-image]', el)
      const texts = gsap.utils.toArray<HTMLElement>('[data-fw-text]', el)
      if (!desktop) return
      // the pinned text column is as tall as one image (see .left)
      const body = el.querySelector<HTMLElement>('[data-fw-body]')
      const ro = new ResizeObserver(() => body?.style.setProperty('--fw-h', `${figs[0].offsetHeight}px`))
      ro.observe(figs[0])
      gsap.set(figs, motion ? IDLE : { autoAlpha: 0.4 })
      gsap.set(figs[0], motion ? ACTIVE : { autoAlpha: 1 })
      gsap.set(texts, { autoAlpha: 0 })
      gsap.set(texts[0], { autoAlpha: 1 })
      const on = new Set<number>()

      // the running swap, killed by reference: killTweensOf()/overwrite miss staggered tweens (GSAP 3.15),
      // and a quick scroll back and forth used to leave every text hidden
      let outTl: gsap.core.Timeline | undefined
      let inTw: gsap.core.Tween | undefined
      let figTws: gsap.core.Tween[] = []
      const swap = (next: number) => {
        const prev = activeRef.current
        if (next === prev) return
        activeRef.current = next
        setActive(next)
        outTl?.kill()
        inTw?.kill()
        figTws.forEach((t) => t.kill())
        if (!motion) {
          figTws = figs.map((f, k) => gsap.to(f, { autoAlpha: k === next ? 1 : 0.4, duration: 0.2 }))
          texts.forEach((t, k) => gsap.to(t, { autoAlpha: k === next ? 1 : 0, duration: 0.2, overwrite: true }))
          return
        }
        figTws = figs.map((f, k) => gsap.to(f, { ...(k === next ? ACTIVE : IDLE), duration: 0.6, ease: 'power3.out' }))
        // anything other than the outgoing and incoming text is put straight back to its resting state
        texts.forEach((t, k) => {
          if (k === prev || k === next) return
          gsap.set(t, { autoAlpha: 0 })
          gsap.set(t.querySelectorAll('[data-fw-part]'), { clearProps: 'all' })
        })
        const outEls = texts[prev].querySelectorAll('[data-fw-part]')
        const inEls = texts[next].querySelectorAll('[data-fw-part]')
        outTl = gsap.timeline()
          .to(outEls, { yPercent: -30, color: 'rgba(0,0,0,0.15)', autoAlpha: 0, duration: 0.5, ease: 'power3.in', stagger: 0.03 })
          .set(texts[prev], { autoAlpha: 0 })
          .set(outEls, { clearProps: 'all' })
        gsap.set(texts[next], { autoAlpha: 1 })
        gsap.set(inEls, { clearProps: 'color' }) // in case its own fade-out was cut short
        inTw = gsap.fromTo(
          inEls,
          { yPercent: 30, autoAlpha: 0, filter: 'blur(6px)' },
          { yPercent: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out', stagger: 0.06, delay: 0.25 },
        )
      }

      figs.forEach((fig, i) => {
        ScrollTrigger.create({
          trigger: fig,
          // first and last images stay active right up to the section's ends
          start: i === 0 ? 'top bottom' : 'top 60%',
          end: i === figs.length - 1 ? 'bottom top' : 'bottom 40%',
          onToggle: (self) => {
            if (self.isActive) {
              on.add(i)
              swap(i)
            } else {
              on.delete(i)
              if (activeRef.current === i && on.size) swap([...on][on.size - 1])
            }
          },
        })
      })
      return () => ro.disconnect()
    })
  }, [])

  return (
    <section ref={root} id="featured-works" className={s.section} data-theme="light" data-surface aria-labelledby="fw-title">
      <header className={`${s.header} page-x`}>
        <SectionLabel data-m="5">Work</SectionLabel>
        {/* one name everywhere (the mobile frame said "Selected works", the menu "Best works") */}
        <h2 id="fw-title" className={`${s.title} t-display-xxl`} data-m="1">Featured works</h2>
      </header>

      <div className={`${s.body} page-x`} data-fw-body>
        <div className={s.left} aria-live="polite">
          <div className={s.textStack}>
            {FEATURED.map((p, i) => (
              <div key={p.slug} className={s.text} data-fw-text aria-hidden={i !== active}>
                <div className={s.textGroup}>
                  <span className={`${s.tag} t-label`} data-fw-part>{p.tag}</span>
                  <h3 className={s.projectTitle} data-fw-part>{p.title}</h3>
                  <p className={`${s.desc} t-body`} data-fw-part>{p.description}</p>
                </div>
                <dl className={s.facts} data-fw-part>
                  <div><dd className={s.factValue}>{p.role}</dd><dt className="t-caption muted">Role</dt></div>
                  <div><dd className={s.factValue}>{p.year}</dd><dt className="t-caption muted">Year</dt></div>
                </dl>
              </div>
            ))}
          </div>
        </div>

        <ol className={s.images}>
          {FEATURED.map((p, i) => (
            <li key={p.slug} className={s.item}>
              <button
                type="button"
                className={s.figure}
                data-fw-image
                onClick={() => open(p.slug)}
                aria-label={`View project: ${p.title}`}
                {...cursor}
              >
                <Img src={p.image} alt="" sizes="(min-width: 768px) 56vw, 100vw" className={s.img} />
                <StaticViewPill label="View project" />
              </button>
              {/* Mobile: text sits under each image (Figma 465:36723) */}
              <div className={s.mobileText}>
                <p className="t-caption muted">{String(i + 1).padStart(2, '0')}<span className={`${s.tag} t-label`}>{p.tag}</span></p>
                <h3 className={`${s.mobileTitle} t-display-l`}>{p.title}</h3>
                <p className="t-body-small muted">{p.description}</p>
                <dl className={s.facts}>
                  <div><dd className={`${s.factValueSm} t-title`}>{p.role}</dd><dt className="t-caption muted">Role</dt></div>
                  <div><dd className={`${s.factValueSm} t-title`}>{p.year}</dd><dt className="t-caption muted">Year</dt></div>
                </dl>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
