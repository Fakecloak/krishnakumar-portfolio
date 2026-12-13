import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap, Flip, MQ } from '@/lib/gsap'
import { useGsap } from '@/hooks/useGsap'
import { initReveals } from '@/lib/reveals'
import { cue } from '@/lib/intro'
import { createMarquee, type Marquee } from '@/lib/marquee'
import { SLIDES, type Slide } from '@/data/slides'
import { useProjectPanel } from '@/hooks/useProjectPanel'
import { usePageTransition } from '@/components/PageTransition/PageTransition'
import { useCursorPill } from '@/components/CursorPill/CursorPill'
import { Img } from '@/components/Img'
import { Icon } from '@/components/Icon'
import { RollText } from '@/components/RollText'
import s from './Hero.module.css'

/** Hero (132:16386 desktop / 465:36724 mobile) — H1 intro, marquee slideshow with hover-enlarge, I16 grey-out. */
export function Hero() {
  const { open } = useProjectPanel()
  const { go } = usePageTransition()
  const track = useRef<HTMLDivElement>(null)
  const marquee = useRef<Marquee | null>(null)
  const [mode, setMode] = useState<'desktop' | 'mobile'>(() => (window.matchMedia(MQ.mobile).matches ? 'mobile' : 'desktop'))
  const [reduced, setReduced] = useState(() => window.matchMedia(MQ.reduce).matches)
  const [front, setFront] = useState(0)
  const frontRef = useRef(0)
  const hoverTween = useRef<gsap.core.Tween | null>(null)
  const [enlarged, setEnlarged] = useState<number | null>(null)
  const cursor = useCursorPill()
  const resumeTimer = useRef<number>(0)

  useEffect(() => {
    const m = window.matchMedia(MQ.mobile)
    const r = window.matchMedia(MQ.reduce)
    const on = () => {
      setMode(m.matches ? 'mobile' : 'desktop')
      setReduced(r.matches)
    }
    m.addEventListener('change', on)
    r.addEventListener('change', on)
    return () => {
      m.removeEventListener('change', on)
      r.removeEventListener('change', on)
    }
  }, [])

  const slides = mode === 'mobile' ? SLIDES.filter((x) => x.mobile) : SLIDES
  const loop = mode === 'desktop' && !reduced
  const rendered = loop ? [...slides, ...slides] : slides

  const activate = useCallback(
    (sl: Slide) => {
      if (sl.target.kind === 'panel') open(sl.target.slug)
      else go(sl.target.to)
    },
    [open, go],
  )

  const root = useGsap<HTMLElement>(
    (_ctx, el) => {
      initReveals(el)
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motionOK, desktop: MQ.desktop }, (c) => {
        const { motion, desktop } = c.conditions as Record<string, boolean>
        if (!motion) return
        // 1.4s — side note fades up; slides slide in from the right, then the marquee starts
        // fromTo (not from): explicit end values, so a re-run can never "finish" at a mid-tween opacity
        gsap.fromTo('[data-hero-side]', { y: desktop ? 40 : 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', delay: cue(1.4) })
        gsap.fromTo('[data-hero-slide]', { xPercent: 20, autoAlpha: 0 }, {
          xPercent: 0,
          autoAlpha: 1,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.1,
          delay: cue(1.4),
          onComplete: () => {
            if (desktop && track.current) marquee.current = createMarquee(track.current, { speed: 40 })
          },
        })
        gsap.fromTo('[data-hero-controls]', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', delay: cue(1.9) })

        // I16 — hero greys out as it leaves the viewport; heading moves up at 0.6× scroll speed
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
        tl.to('[data-hero-strip]', { filter: 'grayscale(1)', opacity: 0.4, ease: 'none' }, 0)
        tl.to('[data-hero-heading]', { y: () => el.offsetHeight * 0.4, ease: 'none' }, 0)
        return () => {
          marquee.current?.kill()
          marquee.current = null
        }
      })
    },
    [mode, reduced],
  )

  /* ---------- desktop hover: pause loop + Flip-enlarge the card ---------- */
  const enlarge = (i: number | null) => {
    const t = track.current
    if (!t || mode !== 'desktop') return
    const cards = Array.from(t.children) as HTMLElement[]
    const state = Flip.getState(cards)
    setEnlarged(i)
    // apply class synchronously so Flip can measure the end state
    cards.forEach((c, k) => c.classList.toggle(s.big, k === i))
    // the fade-in leaves inline visibility on the title; clear it on every other card so it can't linger
    // Kill the previous fade-in by reference: killTweensOf() does not stop a staggered tween (GSAP 3.15),
    // so a quick sweep across the cards used to leave every title faded in.
    hoverTween.current?.kill()
    hoverTween.current = null
    const others = cards.flatMap((c, k) => (k === i ? [] : Array.from(c.querySelectorAll('[data-hover-text]'))))
    gsap.set(others, { clearProps: 'all' })
    if (!reduced) {
      Flip.from(state, { duration: 0.6, ease: 'expo.out', nested: true, simple: true })
      if (i !== null) {
        hoverTween.current = gsap.fromTo(cards[i].querySelector('[data-hover-text]'), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out', delay: 0.15 })
      }
    }
    marquee.current?.measure()
    if (i === null) marquee.current?.play(0.4)
    else marquee.current?.pause(0.4)
  }

  /* ---------- reduced motion / no loop: arrows ---------- */
  const step = (dir: 1 | -1) => {
    const t = track.current
    if (!t) return
    const next = (front + dir + slides.length) % slides.length
    setFront(next)
    const card = t.children[next] as HTMLElement
    const parent = t.parentElement!
    parent.scrollTo({ left: card.offsetLeft - t.offsetLeft, behavior: reduced ? 'auto' : 'smooth' })
  }

  /* ---------- mobile: native scroll-snap; auto-advance; tap pauses + enlarges, resumes after 4s or a swipe ---------- */
  const scroller = useRef<HTMLDivElement>(null)
  const paused = useRef(false)
  useEffect(() => {
    if (mode !== 'mobile') return
    const sc = scroller.current
    if (!sc) return
    let raf = 0
    const auto = { running: false }
    const onScroll = () => {
      if (auto.running) return // the auto-advance tween sets the front card itself
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const cards = Array.from(sc.querySelectorAll<HTMLElement>('[data-hero-slide]'))
        let best = 0
        let bestD = Infinity
        cards.forEach((c, i) => {
          const d = Math.abs(c.getBoundingClientRect().left - sc.getBoundingClientRect().left - parseFloat(getComputedStyle(sc).scrollPaddingLeft || '0'))
          if (d < bestD) {
            bestD = d
            best = i
          }
        })
        frontRef.current = best
        setFront(best)
      })
    }
    const onTouch = () => {
      // a swipe takes over from the auto-advance, which resumes after the usual pause
      tween?.kill()
      endAuto()
      if (paused.current) {
        paused.current = false
        setEnlarged(null)
      }
      lastTouch = performance.now()
    }
    let tween: gsap.core.Tween | undefined
    let lastTouch = 0
    const endAuto = () => {
      auto.running = false
      sc.style.scrollSnapType = ''
    }
    // Auto-advance. Programmatic smooth scrolling inside a mandatory scroll-snap strip gets snapped back
    // (iOS Safari especially), and the cards resize as the front one changes. So snapping is switched off
    // for the move, the target is worked out for the final layout, and snapping comes back at the end.
    const advance = () => {
      if (paused.current || document.hidden || auto.running) return
      if (performance.now() - lastTouch < 4000) return
      if (sc.getBoundingClientRect().bottom < 0) return // scrolled past the hero
      const cards = Array.from(sc.querySelectorAll<HTMLElement>('[data-hero-slide]'))
      if (cards.length < 2) return
      const cur = frontRef.current
      const next = (cur + 1) % cards.length
      const small = cards.find((_c, i) => i !== cur)!.offsetWidth
      const gap = parseFloat(getComputedStyle(cards[0].parentElement!).columnGap) || 0
      const base = sc.scrollLeft - cur * (small + gap) // scroll position that puts card 0 at the start
      auto.running = true
      sc.style.scrollSnapType = 'none'
      frontRef.current = next
      setFront(next)
      tween = gsap.to(sc, {
        scrollTo: { x: Math.max(0, base + next * (small + gap)), autoKill: false },
        duration: next === 0 ? 0.9 : 0.7,
        ease: 'power3.inOut',
        onComplete: endAuto,
        onInterrupt: endAuto,
      })
    }
    sc.addEventListener('scroll', onScroll, { passive: true })
    sc.addEventListener('touchstart', onTouch, { passive: true })
    // reduced motion: no auto-advance (WCAG 2.2.2 / the motion board); the strip still swipes
    const id = reduced ? 0 : window.setInterval(advance, 3600)
    return () => {
      sc.removeEventListener('scroll', onScroll)
      sc.removeEventListener('touchstart', onTouch)
      window.clearInterval(id)
      cancelAnimationFrame(raf)
      tween?.kill()
      endAuto()
    }
  }, [mode, reduced])

  const onMobileTap = (i: number) => {
    window.clearTimeout(resumeTimer.current)
    if (paused.current && enlarged === i) {
      paused.current = false
      setEnlarged(null)
      return
    }
    paused.current = true
    setEnlarged(i)
    resumeTimer.current = window.setTimeout(() => {
      paused.current = false
      setEnlarged(null)
    }, 4000)
  }

  return (
    <section ref={root} className={s.hero} data-theme="dark" data-surface aria-label="Introduction">
      <div className={`${s.top} page-x`}>
        {/* the fade is on a wrapper: the heading itself carries the I16 scroll parallax */}
        <div data-m="fade" data-m-immediate data-m-delay={cue(0.6)}>
          <h1 className={`${s.heading} t-display-xl`} data-hero-heading>
            Designing clear websites <br className={s.headBr} />
            and products for complex work
          </h1>
        </div>
        <div className={s.side} data-hero-side>
          <p className={s.intro}>
            Web & product designer <br className={s.br} />
            at Lil Big Things, <br className={s.br} />
            based in India{mode === 'mobile' && '.'}
          </p>
          <p className={s.index} aria-hidden="true">
            ./KK
            <br />
            Portfolio
            <br />
            2026
          </p>
        </div>
      </div>

      <div className={s.stripWrap} data-hero-strip>
        <div
          ref={scroller}
          className={`${s.viewport} ${loop ? s.looping : s.scrollable}`}
          role="region"
          aria-roledescription="carousel"
          aria-label="Selected projects"
        >
          <div ref={track} className={s.track} onPointerLeave={() => enlarged !== null && enlarge(null)}>
            {rendered.map((sl, i) => {
              const real = i % slides.length
              const clone = i >= slides.length
              const isBig = mode === 'mobile' ? front === real || enlarged === real : enlarged === i
              // only the hovered (desktop) or in-view (touch) project is highlighted; the rest sit at 50%
              const dim = mode === 'mobile' ? !isBig : enlarged !== null && !isBig
              return (
                <div
                  key={`${sl.id}-${i}`}
                  className={`${s.slide} ${isBig ? s.big : ''} ${dim ? s.dim : ''}`}
                  data-hero-slide
                  aria-hidden={clone || undefined}
                  role={clone ? undefined : 'group'}
                  aria-roledescription={clone ? undefined : 'slide'}
                  aria-label={clone ? undefined : `${real + 1} of ${slides.length}: ${sl.title}`}
                  onPointerEnter={(e) => {
                    if (mode !== 'desktop' || e.pointerType !== 'mouse') return
                    enlarge(i)
                    cursor.show('View project')
                  }}
                  onPointerLeave={cursor.hide}
                  onPointerDown={(e) => mode === 'desktop' && e.pointerType === 'mouse' && cursor.press()}
                  onClick={mode === 'mobile' ? () => onMobileTap(real) : (e) => {
                    if ((e.nativeEvent as PointerEvent).pointerType !== 'mouse') return
                    cursor.hide()
                    activate(sl)
                  }}
                >
                  <div className={s.media}>
                    <Img src={sl.image} alt="" sizes="(min-width: 768px) 47vw, 85vw" priority={i < 3} className={s.img} />
                  </div>
                  <div className={s.shade} aria-hidden="true" />
                  <div className={s.caption}>
                    <p className={s.title} data-hover-text>{sl.title}</p>
                  </div>
                  <button
                    type="button"
                    className={s.view}
                    tabIndex={clone ? -1 : 0}
                    onFocus={(e) => {
                      if (mode !== 'desktop') return
                      // focus can scroll the overflow:hidden viewport; the marquee owns the position instead
                      const card = e.currentTarget.parentElement!
                      const vp = card.parentElement!.parentElement!
                      vp.scrollLeft = 0
                      const r = card.getBoundingClientRect()
                      const edge = vp.getBoundingClientRect()
                      if (marquee.current && (r.left < edge.left || r.right > edge.right)) {
                        // a card that has drifted off-screen jumps to the page's left margin
                        const first = card.parentElement!.children[0] as HTMLElement
                        const firstLeft = first.getBoundingClientRect().left - marquee.current.state.x
                        const margin = document.querySelector('[data-hero-heading]')?.getBoundingClientRect().left ?? 58
                        marquee.current.reveal(card, margin - firstLeft)
                      }
                      enlarge(i)
                    }}
                    onBlur={(e) => {
                      if (mode !== 'desktop') return
                      const next = e.relatedTarget as Node | null
                      if (!next || !track.current?.contains(next)) enlarge(null)
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      activate(sl)
                    }}
                    aria-label={`View project: ${sl.title}`}
                  >
                    <span>View project</span>
                    <span className={s.viewCircle}>
                      <Icon name="arrow" size={14} />
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <div className={`${s.controls} ${loop ? s.controlsHidden : ''}`} data-hero-controls>
          <span className={`${s.counter} t-label`} aria-live="polite">
            <RollText value={String(front + 1).padStart(2, '0')} /> / {String(slides.length).padStart(2, '0')}
          </span>
          <span className={s.progress} aria-hidden="true">
            <span className={s.progressFill} style={{ transform: `scaleX(${(front + 1) / slides.length})` }} />
          </span>
          {mode === 'desktop' && (
            <>
              <button type="button" className={s.arrowBtn} onClick={() => step(-1)} aria-label="Previous project">
                <Icon name="arrow" size={18} style={{ transform: 'rotate(180deg)' }} />
              </button>
              <button type="button" className={s.arrowBtn} onClick={() => step(1)} aria-label="Next project">
                <Icon name="arrow" size={18} />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
