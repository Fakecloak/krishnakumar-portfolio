import { gsap } from './gsap'

/**
 * Continuous left-scrolling loop for a flex track that contains the item list rendered twice.
 * Works with items that change size (hover-enlarge), because wrap distance is re-measured
 * from the second set's first item every frame. Speed is px/s; `timeScale` eases for pause/resume.
 */
export function createMarquee(track: HTMLElement, { speed = 40 }: { speed?: number } = {}) {
  const state = { x: 0, timeScale: 1 }
  let wrapAt = 0
  const measure = () => {
    const items = track.children
    const half = items.length / 2
    const second = items[half] as HTMLElement | undefined
    wrapAt = second ? second.offsetLeft - (items[0] as HTMLElement).offsetLeft : track.scrollWidth / 2
  }
  measure()
  const ro = new ResizeObserver(measure)
  ro.observe(track)

  const tick = (_t: number, dt: number) => {
    if (!wrapAt) measure()
    state.x -= (speed * dt * state.timeScale) / 1000
    if (wrapAt && -state.x >= wrapAt) state.x += wrapAt
    if (state.x > 0) state.x -= wrapAt
    gsap.set(track, { x: state.x, force3D: true })
  }
  gsap.ticker.add(tick)

  let tween: gsap.core.Tween | undefined
  return {
    state,
    pause(duration = 0.4) {
      tween?.kill()
      tween = gsap.to(state, { timeScale: 0, duration, ease: 'power2.out' })
    },
    play(duration = 0.4) {
      tween?.kill()
      tween = gsap.to(state, { timeScale: 1, duration, ease: 'power2.in' })
    },
    nudge(px: number) {
      state.x += px
    },
    /** Jump so `item` sits `offset` px from the track's origin (keyboard focus on an off-screen card). */
    reveal(item: HTMLElement, offset = 0) {
      const first = track.children[0] as HTMLElement
      state.x = -(item.offsetLeft - first.offsetLeft) + offset
      if (wrapAt) while (-state.x >= wrapAt) state.x += wrapAt
      if (state.x > 0 && wrapAt) state.x -= wrapAt
      gsap.set(track, { x: state.x, force3D: true })
    },
    measure,
    kill() {
      tween?.kill()
      gsap.ticker.remove(tick)
      ro.disconnect()
    },
  }
}
export type Marquee = ReturnType<typeof createMarquee>
