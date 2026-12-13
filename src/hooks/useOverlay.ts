import { useEffect, useRef, type RefObject } from 'react'

/** Stack so that Esc closes only the top-most overlay. */
const stack: symbol[] = []
let lockCount = 0
let savedScrollbar = ''

export function lockBodyScroll() {
  if (lockCount++ === 0) {
    const sbw = window.innerWidth - document.documentElement.clientWidth
    savedScrollbar = document.body.style.paddingRight
    document.documentElement.style.setProperty('--scrollbar-comp', `${sbw}px`)
    document.body.style.paddingRight = `${sbw}px`
    document.documentElement.classList.add('is-locked')
  }
}
export function unlockBodyScroll() {
  if (--lockCount <= 0) {
    lockCount = 0
    document.body.style.paddingRight = savedScrollbar
    document.documentElement.style.setProperty('--scrollbar-comp', '0px')
    document.documentElement.classList.remove('is-locked')
  }
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Overlay behaviour: Esc closes (top-most only), Tab is trapped inside `containerRef`,
 * focus moves into the overlay on open and returns to the previously focused element (or `returnTo`) on close,
 * optional body scroll lock.
 */
export function useOverlay(
  open: boolean,
  onClose: () => void,
  containerRef: RefObject<HTMLElement | null>,
  opts: { lockScroll?: boolean; returnTo?: RefObject<HTMLElement | null>; initialFocus?: RefObject<HTMLElement | null> } = {},
) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const id = Symbol('overlay')
    stack.push(id)
    const previouslyFocused = document.activeElement as HTMLElement | null
    if (opts.lockScroll) lockBodyScroll()

    const focusFirst = () => {
      const el = opts.initialFocus?.current ?? containerRef.current?.querySelector<HTMLElement>(FOCUSABLE)
      el?.focus({ preventScroll: true })
    }
    const raf = requestAnimationFrame(focusFirst)

    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current()
      } else if (e.key === 'Tab' && containerRef.current) {
        const items = Array.from(containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
          (el) => el.offsetParent !== null || el === document.activeElement,
        )
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('keydown', onKey)
      const i = stack.indexOf(id)
      if (i >= 0) stack.splice(i, 1)
      if (opts.lockScroll) unlockBodyScroll()
      const target = opts.returnTo?.current ?? previouslyFocused
      target?.focus?.({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
}
