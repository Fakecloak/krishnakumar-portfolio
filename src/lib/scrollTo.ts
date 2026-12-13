import { gsap, prefersReducedMotion } from './gsap'

/** Smooth scroll to an element id (I10 uses power3.inOut, 1s). */
export function scrollToId(id: string, offset = 0) {
  const el = document.getElementById(id)
  if (!el) return false
  if (prefersReducedMotion()) {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset })
  } else {
    gsap.to(window, { scrollTo: { y: el, offsetY: offset, autoKill: true }, duration: 1, ease: 'power3.inOut' })
  }
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
  return true
}
