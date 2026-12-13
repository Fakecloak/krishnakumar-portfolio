import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { isFirstVisit, markVisited } from '@/lib/intro'
import s from './PageLoader.module.css'

/** Longest the loader waits for images on a slow connection before letting the page in anyway. */
const MAX_WAIT = 8000
/** Shortest time it stays up, so a warm cache doesn't flash it. */
const MIN_SHOW = 700

/**
 * First visit only.
 * Homepage: the Kk. mark with a thin bar that fills as every image on the page loads (lazy ones are switched
 * to eager). The GSAP global timeline is paused meanwhile, so the whole H1 intro waits behind the cover and
 * starts from 0 when it lifts. Then the H1 cover fade (autoAlpha 1 → 0, 0.9s, power2.inOut).
 * Other pages: just the H1 cover fade.
 */
export function PageLoader() {
  const { pathname } = useLocation()
  const ref = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(!isFirstVisit)
  const [preload] = useState(() => isFirstVisit && pathname === '/')
  const [progress, setProgress] = useState(0)

  useLayoutEffect(() => {
    document.documentElement.classList.remove('first-visit')
    if (!isFirstVisit || !ref.current) return markVisited()
    const reduce = prefersReducedMotion()
    const cover = ref.current
    const lift = () => {
      markVisited()
      if (reduce) return setDone(true)
      gsap.to(cover, { autoAlpha: 0, duration: 0.9, ease: 'power2.inOut', onComplete: () => setDone(true) })
    }
    if (!preload) {
      lift()
      return () => void gsap.killTweensOf(cover)
    }

    const html = document.documentElement
    const prevOverflow = html.style.overflow
    html.style.overflow = 'hidden'
    gsap.globalTimeline.pause()
    const started = performance.now()
    let finished = false
    let raf = 0
    const timers: number[] = []
    const cleanups: (() => void)[] = []

    const finish = () => {
      if (finished) return
      finished = true
      setProgress(1)
      // let the bar reach the end, then let the page in
      const wait = Math.max(reduce ? 0 : 350, MIN_SHOW - (performance.now() - started))
      timers.push(
        window.setTimeout(() => {
          html.style.overflow = prevOverflow
          gsap.globalTimeline.resume()
          lift()
        }, wait),
      )
    }

    // the homepage has committed by the next frame; its images are the ones the browser will actually show
    raf = requestAnimationFrame(() => {
      const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('main img'))
      const total = imgs.length
      if (!total) return finish()
      let loaded = 0
      const tick = () => {
        loaded++
        setProgress(loaded / total)
        if (loaded >= total) finish()
      }
      imgs.forEach((img) => {
        if (img.loading === 'lazy') img.loading = 'eager'
        if (img.complete) return tick()
        const on = () => {
          img.removeEventListener('load', on)
          img.removeEventListener('error', on)
          tick()
        }
        img.addEventListener('load', on)
        img.addEventListener('error', on)
        cleanups.push(() => {
          img.removeEventListener('load', on)
          img.removeEventListener('error', on)
        })
      })
    })
    timers.push(window.setTimeout(finish, MAX_WAIT))

    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      cleanups.forEach((f) => f())
      gsap.killTweensOf(cover)
      html.style.overflow = prevOverflow
      gsap.globalTimeline.resume()
    }
  }, [preload])

  if (done) return null
  return (
    <div ref={ref} className={s.cover} aria-hidden={!preload || undefined} role={preload ? 'progressbar' : undefined} aria-label={preload ? 'Loading' : undefined} aria-valuemin={preload ? 0 : undefined} aria-valuemax={preload ? 100 : undefined} aria-valuenow={preload ? Math.round(progress * 100) : undefined}>
      {preload && (
        <div className={s.center}>
          <span className={`${s.mark} t-label logo-mark`} aria-hidden="true" />
          <span className={s.track} aria-hidden="true">
            <span className={s.fill} style={{ transform: `scaleX(${progress})` }} />
          </span>
        </div>
      )}
    </div>
  )
}
