import { gsap, ScrollTrigger, SplitText, MQ, SCROLL_START, DUR } from './gsap'

/**
 * Declarative reveal patterns (Figma Motion board, "Reveal patterns"):
 *   data-m="1"  heading line mask        data-m="2"  paragraph line focus (scrub)
 *   data-m="3"  image unmask            data-m="4"  image parallax (desktop only)
 *   data-m="5"  pill pop                data-m="6"  line draw
 *   data-m="fade" plain fade-up (detail rows, stats, footer columns)
 * Optional: data-m-delay="0.2" (seconds), data-m-immediate (play on mount, no ScrollTrigger)
 * M3/M4 expect a child marked [data-m-inner] (the <img> or <picture> wrapper).
 *
 * Call inside a gsap.context (useGsap) so everything reverts on unmount.
 */
export function initReveals(root: Element, opts: { scroller?: Element | null; start?: string } = {}) {
  const scroller = opts.scroller ?? undefined
  const start = opts.start ?? SCROLL_START
  const mm = gsap.matchMedia()
  const q = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T & HTMLElement>(sel))

  const st = (trigger: Element, extra: ScrollTrigger.Vars = {}): ScrollTrigger.Vars => ({
    trigger,
    start,
    once: true,
    scroller,
    ...extra,
  })
  const delayOf = (el: HTMLElement) => parseFloat(el.dataset.mDelay ?? '0') || 0
  const trig = (el: HTMLElement, vars: ScrollTrigger.Vars = {}) =>
    el.hasAttribute('data-m-immediate') ? undefined : st(el, vars)

  mm.add(
    { motion: MQ.motionOK, reduce: MQ.reduce, desktop: MQ.desktop, mobile: MQ.mobile },
    (ctx) => {
      const { reduce, desktop } = ctx.conditions as Record<string, boolean>

      // Reduced motion: everything becomes a 0.2s opacity fade; no split text, no parallax.
      if (reduce) {
        q('[data-m]').forEach((el) => {
          if (el.dataset.m === '4') return
          gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: DUR.reduced, delay: delayOf(el), scrollTrigger: trig(el) })
        })
        return
      }

      const travel = desktop ? 40 : 20
      // SplitText's aria-label is only allowed on headings, links and buttons; elsewhere the split text is read as-is
      const aria = (el: HTMLElement) => (/^(H[1-6]|A|BUTTON)$/.test(el.tagName) ? 'auto' : 'none')
      const revealDur = desktop ? 0.9 : 0.8

      // M1 — heading line mask: each line slides up from behind its own mask as one piece (no word or
      // letter stagger; a multi-line heading's lines follow each other by data-m-stagger, default 0.08s)
      q('[data-m="1"]').forEach((el) => {
        SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'm1-line', autoSplit: true, aria: aria(el),
          onSplit(self) {
            return gsap.fromTo(self.lines, { yPercent: 105 }, {
              yPercent: 0,
              duration: revealDur,
              ease: 'expo.out',
              stagger: parseFloat(el.dataset.mStagger ?? '0.08'),
              delay: delayOf(el),
              scrollTrigger: trig(el),
            })
          },
        })
        el.style.visibility = 'visible'
      })

      // M2 — paragraph line focus, scroll-linked
      q('[data-m="2"]').forEach((el) => {
        SplitText.create(el, { type: 'lines', linesClass: 'm2-line', autoSplit: true, aria: aria(el),
          onSplit(self) {
            return gsap.fromTo(
              self.lines,
              { autoAlpha: 0.12, filter: 'blur(8px)', y: 12 },
              {
                autoAlpha: 1, filter: 'blur(0px)', y: 0, stagger: 0.15, ease: 'none',
                scrollTrigger: el.hasAttribute('data-m-immediate')
                  ? undefined
                  : { trigger: el, start, end: 'top 45%', scrub: true, scroller },
                ...(el.hasAttribute('data-m-immediate') ? { duration: 0.8, ease: 'expo.out', delay: delayOf(el) } : {}),
              },
            )
          },
        })
      })

      // M3 — image unmask (top to bottom) + inner scale
      q('[data-m="3"]').forEach((el) => {
        const inner = el.querySelector('[data-m-inner]')
        const tl = gsap.timeline({ scrollTrigger: trig(el), delay: delayOf(el) })
        tl.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' })
        if (inner) tl.fromTo(inner, { scale: 1.15 }, { scale: 1, duration: 1.2, ease: 'expo.inOut' }, 0)
      })

      // M4 — parallax (off below 768px)
      if (desktop) {
        q('[data-m4]').forEach((el) => {
          const inner = el.querySelector('[data-m4-inner]') ?? el.querySelector('[data-m-inner]')
          if (!inner) return
          gsap.fromTo(inner, { yPercent: -8 }, {
            yPercent: 8, ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6, scroller },
          })
        })
      }

      // M5 — pill pop
      q('[data-m="5"]').forEach((el) => {
        gsap.fromTo(el, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)', delay: 0.1 + delayOf(el), scrollTrigger: trig(el) })
      })

      // M6 — line draw (siblings that share a parent stagger together)
      const m6 = q('[data-m="6"]')
      const groups = new Map<Element, HTMLElement[]>()
      m6.forEach((el) => {
        const key = el.closest('[data-m6-group]') ?? el
        groups.set(key, [...(groups.get(key) ?? []), el])
      })
      groups.forEach((els, key) => {
        gsap.fromTo(els, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 1, ease: 'expo.out', stagger: 0.06, scrollTrigger: st(key) })
      })

      // Plain fade-up. Opacity, not autoAlpha: links inside stay focusable before they are revealed,
      // and tabbing to one scrolls it into view, which plays the reveal.
      q('[data-m="fade"]').forEach((el) => {
        gsap.fromTo(el, { y: travel, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', delay: delayOf(el), scrollTrigger: trig(el) })
      })
    },
  )
  return mm
}

/** Refresh ScrollTrigger (debounced) whenever an image finishes loading anywhere in the document. */
export function installImageRefresh() {
  let t: number | undefined
  const onLoad = (e: Event) => {
    if ((e.target as Element)?.tagName !== 'IMG') return
    window.clearTimeout(t)
    t = window.setTimeout(() => ScrollTrigger.refresh(), 120)
  }
  document.addEventListener('load', onLoad, true)
  return () => document.removeEventListener('load', onLoad, true)
}
