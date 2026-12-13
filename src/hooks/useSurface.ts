import { useEffect, useState } from 'react'

/**
 * Returns the colour mode ("dark" | "light") of the page section under a fixed element at viewport y,
 * reading data-theme on sections (I1). Also reports whether the footer is in view.
 */
export function useSurface(probeY: number) {
  const [surface, setSurface] = useState<'dark' | 'light'>('dark')
  const [footer, setFooter] = useState(false)
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const sections = document.querySelectorAll<HTMLElement>('[data-surface]')
      for (const sec of sections) {
        const r = sec.getBoundingClientRect()
        if (r.top <= probeY && r.bottom > probeY) {
          setSurface(sec.dataset.theme === 'light' ? 'light' : 'dark')
          break
        }
      }
      const f = document.getElementById('site-footer')
      if (f) setFooter(f.getBoundingClientRect().top < window.innerHeight * 0.85)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    const mo = new MutationObserver(on)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      mo.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [probeY])
  return { surface, footer }
}
