import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { gsap, MQ, prefersReducedMotion } from '@/lib/gsap'
import { useOverlay } from '@/hooks/useOverlay'
import { Img } from '@/components/Img'
import { Icon } from '@/components/Icon'
import type { CaseVisual } from '@/data/caseStudies'
import s from './ImageZoom.module.css'

/** Panels are designed 848 wide; everything inside scales from that width (container units). */
const BASE = 848
const MIN_PCT = 50
const MAX_PCT = 400
const STEP = 25

/** Case-study visual panel: #1c1c1c, r24, diagram inset 32 (scaled to the panel's width). */
export function VisualPanel({ visual, sizes, inner }: { visual: CaseVisual; sizes: string; inner?: boolean }) {
  const [pt, px, pb] = visual.pad ?? [32, 32, 32]
  const style = { '--pt': pt, '--px': px, '--pb': pb } as CSSProperties
  return (
    <span className={s.panelWrap}>
      <span className={s.panel} style={style}>
        {visual.crop ? (
          <span className={s.crop} style={{ aspectRatio: visual.crop.aspect }}>
            <Img
              src={visual.src}
              alt={visual.alt}
              sizes={sizes}
              inner={inner}
              className={s.cropImg}
              style={{ width: visual.crop.width, left: visual.crop.left, top: visual.crop.top }}
            />
          </span>
        ) : (
          <Img src={visual.src} alt={visual.alt} sizes={sizes} inner={inner} className={s.panelImg} />
        )}
      </span>
    </span>
  )
}

/** Thumbnail that opens the I11 image zoom. Mobile adds the "Tap to zoom" caption (468:38823). */
export function ZoomableVisual({ visual }: { visual: CaseVisual }) {
  // the thumbnail button while the lightbox is open, null when closed
  const [thumb, setThumb] = useState<HTMLButtonElement | null>(null)
  return (
    <figure className={s.figure}>
      <button
        type="button"
        className={s.thumb}
        onClick={(e) => setThumb(e.currentTarget)}
        aria-haspopup="dialog"
        aria-label={`Zoom image: ${visual.title}`}
        data-m="3"
      >
        <VisualPanel visual={visual} sizes="(min-width: 768px) 784px, 92vw" inner />
      </button>
      <figcaption className={`${s.tap} t-caption`} aria-hidden="true">Tap to zoom</figcaption>
      {thumb && <ImageZoom visual={visual} thumb={thumb} onClosed={() => setThumb(null)} />}
    </figure>
  )
}

type View = { x: number; y: number; k: number }

/**
 * I11 image zoom (463:41352): the panel flies from the thumbnail to a full-screen dark view (0.6s power3.inOut).
 * Wheel / pinch / buttons / + − 0 keys zoom; drag or arrow keys pan; Esc or Close flies it back.
 * Percentages are relative to the thumbnail's width, so 1440 opens at 150% as in the file.
 */
export function ImageZoom({ visual, thumb, onClosed }: { visual: CaseVisual; thumb: HTMLElement; onClosed: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const chrome = useRef<HTMLElement[]>([])
  const stage = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const view = useRef<View>({ x: 0, y: 0, k: 1 })
  const unit = useRef(1) // scale that equals 100%
  const closing = useRef(false)
  const [pct, setPct] = useState(100)
  const mobile = window.matchMedia(MQ.mobile).matches
  const top = mobile ? 64 + 16 : 84 + 26 // below the bar, as in the file (panel at y110)
  const side = mobile ? 20 : 84

  const apply = (v: View, animate = false) => {
    view.current = v
    setPct(Math.round((v.k / unit.current) * 100))
    if (animate && !prefersReducedMotion()) gsap.to(content.current, { x: v.x, y: v.y, scale: v.k, duration: 0.3, ease: 'power3.out', overwrite: true })
    else gsap.set(content.current, { x: v.x, y: v.y, scale: v.k, overwrite: true })
  }

  const fit = (): View => {
    const W = window.innerWidth
    if (mobile) {
      // a phone thumbnail is already full width: open larger (up to 200%, as tall as the screen allows), centred
      const H = window.innerHeight - top - 60
      const h0 = content.current?.offsetHeight ?? BASE
      const k = Math.max(unit.current, Math.min(unit.current * 2, H / h0))
      return { x: (W - BASE * k) / 2, y: top + Math.max(0, (H - h0 * k) / 2), k }
    }
    const k = Math.min((W - side * 2) / BASE, 1.5)
    return { x: (W - BASE * k) / 2, y: top, k }
  }

  const thumbView = (): View => {
    const r = thumb.getBoundingClientRect()
    return { x: r.left, y: r.top, k: r.width / BASE }
  }

  /** keep at least the edges reachable; centre when the image is smaller than the viewport */
  const clamp = (v: View): View => {
    const W = window.innerWidth
    const H = window.innerHeight
    const w = BASE * v.k
    const h = (content.current?.offsetHeight ?? 0) * v.k
    const x = w <= W - side * 2 ? (W - w) / 2 : Math.min(side, Math.max(W - w - side, v.x))
    const y = h <= H - top - 26 ? Math.min(Math.max(v.y, top), H - h - 26) : Math.min(top, Math.max(H - h - 26, v.y))
    return { ...v, x, y }
  }

  const zoomTo = (k: number, cx = window.innerWidth / 2, cy = window.innerHeight / 2, animate = false) => {
    const lo = (unit.current * MIN_PCT) / 100
    const hi = (unit.current * MAX_PCT) / 100
    const nk = Math.min(hi, Math.max(lo, k))
    const v = view.current
    apply(clamp({ k: nk, x: cx - ((cx - v.x) * nk) / v.k, y: cy - ((cy - v.y) * nk) / v.k }), animate)
  }
  const step = (dir: 1 | -1) => {
    const now = Math.round((view.current.k / unit.current) * 100)
    const next = (Math.round(now / STEP) + dir) * STEP
    zoomTo((next / 100) * unit.current, undefined, undefined, true)
  }

  // open: fly from the thumbnail
  useLayoutEffect(() => {
    unit.current = thumb.getBoundingClientRect().width / BASE
    const target = fit()
    const reduce = prefersReducedMotion()
    gsap.set(thumb, { visibility: 'hidden' })
    if (reduce) {
      apply(target)
      gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 })
      return
    }
    const from = thumbView()
    gsap.set(content.current, { x: from.x, y: from.y, scale: from.k })
    view.current = target
    setPct(Math.round((target.k / unit.current) * 100))
    gsap.to(content.current, { x: target.x, y: target.y, scale: target.k, duration: 0.6, ease: 'power3.inOut' })
    gsap.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power3.inOut' })
    // opacity only: the Close button must stay focusable while it fades in
    gsap.fromTo(chrome.current, { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 0.3 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const done = () => {
      gsap.set(thumb, { clearProps: 'visibility' })
      onClosed()
    }
    if (prefersReducedMotion()) {
      gsap.to(root.current, { autoAlpha: 0, duration: 0.2, onComplete: done })
      return
    }
    const to = thumbView()
    gsap.to(chrome.current, { opacity: 0, duration: 0.2, overwrite: true })
    gsap.to(backdrop.current, { autoAlpha: 0, duration: 0.6, ease: 'power3.inOut' })
    gsap.to(content.current, { x: to.x, y: to.y, scale: to.k, duration: 0.6, ease: 'power3.inOut', overwrite: true, onComplete: done })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useOverlay(true, close, root, { lockScroll: true, initialFocus: closeBtn, returnTo: { current: thumb } })

  // wheel zoom (non-passive so the page doesn't scroll), pinch + drag via pointers, keyboard
  useEffect(() => {
    const el = stage.current!
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (closing.current) return
      zoomTo(view.current.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY)
    }
    const pts = new Map<number, { x: number; y: number }>()
    let last: { x: number; y: number; d: number } | null = null
    const mid = () => {
      const [a, b] = [...pts.values()]
      return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : { ...a, d: 0 }
    }
    const down = (e: PointerEvent) => {
      if (closing.current) return
      try {
        el.setPointerCapture(e.pointerId)
      } catch {
        /* pointer already gone */
      }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      last = mid()
      el.classList.add(s.dragging)
    }
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId) || !last) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      const m = mid()
      const v = view.current
      let next: View = { ...v, x: v.x + m.x - last.x, y: v.y + m.y - last.y }
      if (pts.size > 1 && last.d > 0) {
        const lo = (unit.current * MIN_PCT) / 100
        const hi = (unit.current * MAX_PCT) / 100
        const k = Math.min(hi, Math.max(lo, v.k * (m.d / last.d)))
        next = { k, x: m.x - ((m.x - next.x) * k) / v.k, y: m.y - ((m.y - next.y) * k) / v.k }
      }
      apply(clamp(next))
      last = m
    }
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId)
      last = pts.size ? mid() : null
      if (!pts.size) el.classList.remove(s.dragging)
    }
    const onKey = (e: KeyboardEvent) => {
      if (closing.current || (e.target as HTMLElement).tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return
      const v = view.current
      const pan = (dx: number, dy: number) => apply(clamp({ ...v, x: v.x + dx, y: v.y + dy }), true)
      if (e.key === '+' || e.key === '=') step(1)
      else if (e.key === '-' || e.key === '_') step(-1)
      else if (e.key === '0') apply(fit(), true)
      else if (e.key === 'ArrowUp') pan(0, 80)
      else if (e.key === 'ArrowDown') pan(0, -80)
      else if (e.key === 'ArrowLeft') pan(80, 0)
      else if (e.key === 'ArrowRight') pan(-80, 0)
      else return
      e.preventDefault()
    }
    const onResize = () => {
      unit.current = thumb.getBoundingClientRect().width / BASE
      apply(fit())
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const addChrome = (el: HTMLElement | null) => {
    if (el && !chrome.current.includes(el)) chrome.current.push(el)
  }

  return createPortal(
    <div ref={root} className={s.root} role="dialog" aria-modal="true" aria-label={`${visual.title}, zoomed`} data-theme="dark">
      <div ref={backdrop} className={s.backdrop} />
      <div ref={stage} className={s.stage}>
        <div ref={content} className={s.content}>
          <VisualPanel visual={visual} sizes="1600px" />
        </div>
      </div>
      <div ref={addChrome} className={s.bar}>
        <p className={`${s.title} t-label`}>{visual.title}</p>
        <div className={s.controls}>
          <button type="button" className={`${s.chip} t-label`} onClick={() => step(-1)} aria-label="Zoom out" disabled={pct <= MIN_PCT}>
            <Icon name="minus" size={16} />
          </button>
          <button type="button" className={`${s.chip} ${s.pct} t-label`} onClick={() => apply(fit(), true)} aria-label={`Zoom ${pct}%. Reset to fit`}>
            {pct}%
          </button>
          <button type="button" className={`${s.chip} t-label`} onClick={() => step(1)} aria-label="Zoom in" disabled={pct >= MAX_PCT}>
            <Icon name="plus" size={16} />
          </button>
          <button ref={closeBtn} type="button" className={`${s.chip} ${s.close} t-label`} onClick={close}>
            <span className={s.closeText}>Close</span>
            <Icon name="x" size={16} />
          </button>
        </div>
      </div>
      <p ref={addChrome} className={`${s.hint} t-caption`} aria-hidden="true">
        {mobile ? 'Pinch to zoom · drag to move' : 'Scroll or pinch to zoom · drag to move · Esc to close'}
      </p>
    </div>,
    document.body,
  )
}
