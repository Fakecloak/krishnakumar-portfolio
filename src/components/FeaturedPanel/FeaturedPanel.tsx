import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, MQ, prefersReducedMotion } from '@/lib/gsap'
import { initReveals } from '@/lib/reveals'
import { useOverlay } from '@/hooks/useOverlay'
import { useProjectPanel } from '@/hooks/useProjectPanel'
import { FEATURED, type FeaturedSlug } from '@/data/projects'
import { PANELS } from '@/data/panels'
import { Img } from '@/components/Img'
import { Icon } from '@/components/Icon'
import { RollText } from '@/components/RollText'
import s from './FeaturedPanel.module.css'

/**
 * Featured work panel (I8 / I9). Desktop: grey scrim + right-side panel rising from the bottom,
 * sticky header (the file's floating Close pill at the left edge was dropped at the owner's request) ("./ Name", "00N / 04", Close).
 * Mobile: full-screen sheet that slides up and closes when dragged down past 120px.
 * Synced to ?project=; Esc / scrim / Close / Back close it; body scroll locked while open.
 */
export function FeaturedPanel() {
  const { current, open, close } = useProjectPanel()
  const [shown, setShown] = useState<FeaturedSlug | null>(current)
  const [scrolled, setScrolled] = useState(false)
  const mobile = useRef(window.matchMedia(MQ.mobile).matches)
  const scrim = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const headerClose = useRef<HTMLButtonElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const closing = useRef(false)
  const wasShown = useRef(false)

  // open / switch
  useEffect(() => {
    if (current) {
      if (!shown) returnTo.current = document.activeElement as HTMLElement
      setShown(current)
      closing.current = false
    }
  }, [current]) // eslint-disable-line react-hooks/exhaustive-deps

  // enter animation + content reveals
  useLayoutEffect(() => {
    if (!shown || !panel.current) return
    mobile.current = window.matchMedia(MQ.mobile).matches
    const reduce = prefersReducedMotion()
    scroller.current?.scrollTo(0, 0)
    setScrolled(false)
    // switching project (Next project): new content only, the panel itself stays put
    const switching = wasShown.current
    wasShown.current = true
    const ctx = gsap.context(() => {
      if (switching) {
        // the previous context's revert put the scrim back to its hidden CSS state
        gsap.set(scrim.current, { autoAlpha: 1 })
      } else if (reduce) {
        gsap.fromTo([scrim.current, panel.current], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 })
      } else {
        gsap.fromTo(scrim.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power1.out' })
        if (mobile.current) gsap.fromTo(panel.current, { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' })
        // desktop: same right-hand panel, rising from below the window (owner's call; the file slides it in from the right)
        else gsap.fromTo(panel.current, { y: () => window.innerHeight }, { y: 0, duration: 0.8, ease: 'expo.out' })
      }
      initReveals(panel.current!, { scroller: scroller.current, start: 'top bottom' })
    }, panel.current.parentElement!)
    return () => ctx.revert()
  }, [shown])

  // exit when the URL loses ?project (Close, Esc, scrim, Back)
  useEffect(() => {
    if (current || !shown || closing.current) return
    closing.current = true
    const reduce = prefersReducedMotion()
    const done = () => {
      wasShown.current = false
      setShown(null)
      closing.current = false
      returnTo.current?.focus?.({ preventScroll: true })
    }
    if (reduce) {
      gsap.to([scrim.current, panel.current], { autoAlpha: 0, duration: 0.2, onComplete: done })
      return
    }
    gsap.to(scrim.current, { autoAlpha: 0, duration: 0.4, ease: 'power3.in', delay: 0.1 })
    gsap.to(panel.current, {
      ...(mobile.current ? { yPercent: 100 } : { y: window.innerHeight }),
      duration: 0.5,
      ease: 'power3.in',
      onComplete: done,
    })
  }, [current, shown])

  // site chrome (logo, Menu Bar, clock) steps back while a panel is up, as in the file
  useEffect(() => {
    document.documentElement.classList.toggle('panel-open', !!shown)
    return () => document.documentElement.classList.remove('panel-open')
  }, [shown])

  useOverlay(!!current, close, panel, { lockScroll: true, initialFocus: headerClose })

  // mobile drag-to-close (handle + header)
  const drag = useRef<{ y0: number; dy: number } | null>(null)
  const onPointerDown = (e: React.PointerEvent) => {
    if (!mobile.current || (scroller.current?.scrollTop ?? 0) > 0) return
    drag.current = { y0: e.clientY, dy: 0 }
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    drag.current.dy = Math.max(0, e.clientY - drag.current.y0)
    gsap.set(panel.current, { y: drag.current.dy })
  }
  const onPointerUp = () => {
    if (!drag.current) return
    const { dy } = drag.current
    drag.current = null
    if (dy > 120) {
      gsap.set(panel.current, { y: 0, yPercent: dy / (panel.current!.offsetHeight / 100) })
      close()
    } else gsap.to(panel.current, { y: 0, duration: 0.4, ease: 'expo.out' })
  }

  if (!shown) return null
  const data = PANELS[shown]
  const meta = FEATURED.find((f) => f.slug === shown)!
  const next = FEATURED[meta.index % FEATURED.length]
  const n = String(meta.index).padStart(3, '0')

  return (
    <div className={s.root}>
      <div ref={scrim} className={s.scrim} onClick={close} aria-hidden="true" />
      <div
        ref={panel}
        className={s.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        data-theme="light"
      >
        <div
          ref={scroller}
          className={s.scroller}
          onScroll={(e) => setScrolled((e.currentTarget as HTMLElement).scrollTop > 8)}
        >
          <div className={`${s.header} ${scrolled ? s.headerScrolled : ''}`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
            <span className={s.handle} aria-hidden="true" />
            <div className={`${s.headerRow} t-label`}>
              <span>./ {data.name}</span>
              <span className={s.counter} aria-label={`Project ${meta.index} of 4`}>
                <RollText value={n} />
                <span className="muted">&nbsp;/ 04</span>
              </span>
              <span className={s.chip}>{data.category}</span>
              <button ref={headerClose} type="button" className={s.headerClose} onClick={close} aria-label="Close project">
                <span className={s.closeText}>Close</span>
                <Icon name="x" size={18} className={s.closeIcon} />
              </button>
            </div>
          </div>

          {/* keyed: SplitText owns the split nodes, so React must not patch them in place when the project changes */}
          <div key={shown} className={s.content}>
            <div className={s.intro}>
              <div className={s.copy}>
                <span className={`${s.category} t-caption`} data-m="5">{data.category}</span>
                <h2 id="panel-title" className={`${s.title} t-display-xl`} data-m="1">{data.title}</h2>
                <p className={`${s.desc} t-body`} data-m="2">{data.description}</p>
                {data.live && (
                  <a href={data.live.href} target="_blank" rel="noopener noreferrer" className={`${s.live} t-label`} data-m="5">
                    {data.live.label}
                    <Icon name="arrow" size={16} className={s.liveArrow} />
                  </a>
                )}
              </div>
              <dl className={s.facts} data-m6-group>
                {data.facts.map((f) => (
                  <div key={f.label} className={s.fact} data-m="fade">
                    <span className={s.factLine} data-m="6" aria-hidden="true" />
                    <dt className="muted">{f.label}</dt>
                    <dd>
                      {f.value}
                      {f.link && (
                        <a href={f.link.href} target="_blank" rel="noopener noreferrer" className={s.factLink}>{f.link.label}</a>
                      )}
                    </dd>
                  </div>
                ))}
                <div className={s.factEnd} aria-hidden="true"><span className={s.factLine} data-m="6" /></div>
              </dl>
            </div>

            <div className={s.screens}>
              {data.screens.map((sc) => (
                <figure key={sc.src} className={s.screen} data-m="3">
                  <Img src={sc.src} alt={sc.alt} sizes="(min-width: 768px) 876px, 100vw" inner className={s.screenImg} />
                </figure>
              ))}
            </div>

            {/* the panel used to end on its last image with nowhere to go */}
            <button type="button" className={s.next} onClick={() => open(next.slug)}>
              <span className={`${s.nextLabel} t-caption muted`}>Next project · {String(next.index).padStart(3, '0')} / 04</span>
              <span className={s.nextRow}>
                <span className={`${s.nextTitle} t-display-l`}>{next.title}</span>
                <span className={s.nextCircle} aria-hidden="true">
                  <Icon name="arrow" size={18} />
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
