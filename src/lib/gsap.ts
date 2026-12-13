import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, ScrollToPlugin)

/**
 * Motion tokens — Figma "Motion & interactions" board (473:46637), Tokens table.
 * Every duration/ease in the app comes from here.
 */
export const DUR = {
  fast: 0.25, // hovers, pill fills, underline draws, toasts
  base: 0.6, // menu, cursor pill, small reveals
  reveal: 1.1, // heading and image reveals
  panelOpen: 0.8,
  panelClose: 0.5,
  reduced: 0.2, // prefers-reduced-motion: everything becomes a 0.2s fade
} as const

export const EASE = {
  out: 'expo.out', // cubic-bezier(0.19, 1, 0.22, 1) — default for anything entering
  inOut: 'power3.inOut', // pinned scroll, Flip morphs
  in: 'power3.in', // anything leaving
} as const

export const STAGGER = { words: 0.03, lines: 0.08, items: 0.1 } as const

export const SCROLL_START = 'top 85%'

/** Fade-up travel: 40px desktop, 20px mobile. */
export const travel = () => (window.matchMedia('(max-width: 767px)').matches ? 20 : 40)

export const MQ = {
  desktop: '(min-width: 768px)',
  mobile: '(max-width: 767px)',
  reduce: '(prefers-reduced-motion: reduce)',
  motionOK: '(prefers-reduced-motion: no-preference)',
  hover: '(hover: hover) and (pointer: fine)',
} as const

export const prefersReducedMotion = () => window.matchMedia(MQ.reduce).matches

export { gsap, ScrollTrigger, SplitText, Flip, ScrollToPlugin }
