import { useLayoutEffect, useRef, type DependencyList, type RefObject } from 'react'
import { gsap } from '@/lib/gsap'

/**
 * Runs GSAP code inside gsap.context scoped to `scope`, reverting everything
 * (tweens, ScrollTriggers, SplitText, matchMedia) on unmount / dep change.
 */
export function useGsap<T extends HTMLElement = HTMLElement>(
  setup: (ctx: gsap.Context, root: T) => void | (() => void),
  deps: DependencyList = [],
  externalRef?: RefObject<T | null>,
) {
  const innerRef = useRef<T>(null)
  const ref = externalRef ?? innerRef
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    let cleanup: void | (() => void)
    const ctx = gsap.context((self) => {
      cleanup = setup(self, root)
    }, root)
    return () => {
      if (typeof cleanup === 'function') cleanup()
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}
