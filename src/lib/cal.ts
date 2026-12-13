/**
 * Cal.com pop-up embed (I3). Buttons carry data-cal-link / data-cal-namespace / data-cal-config,
 * which Cal's own embed script wires up once loaded. We load the script lazily (idle / first intent)
 * to keep it off the critical path; a click before it has loaded opens the modal via the queued API.
 */
export const CAL_LINK = 'krishnakumar-5n8rxx/15min'
export const CAL_NS = '15min'
export const CAL_CONFIG = { layout: 'month_view', theme: 'light' } as const

type CalFn = ((...args: unknown[]) => void) & { loaded?: boolean; ns?: Record<string, (...a: unknown[]) => void>; q?: unknown[] }
declare global {
  interface Window {
    Cal?: CalFn
  }
}

let initialised = false
let scriptReady = false

export function initCal() {
  if (initialised || typeof window === 'undefined') return
  initialised = true
  /* Cal.com's official loader snippet, typed. */
  ;(function (C: Window, A: string, L: string) {
    const p = (a: { q: unknown[] }, ar: unknown) => a.q.push(ar)
    const d = C.document
    C.Cal =
      C.Cal ||
      (function (this: unknown, ...ar: unknown[]) {
        const cal = C.Cal!
        if (!cal.loaded) {
          cal.ns = {}
          cal.q = cal.q || []
          const s = d.createElement('script')
          s.src = A
          s.async = true
          s.onload = () => (scriptReady = true)
          d.head.appendChild(s)
          cal.loaded = true
        }
        if (ar[0] === L) {
          const api = function (...a: unknown[]) {
            p(api as unknown as { q: unknown[] }, a)
          } as unknown as CalFn & { q: unknown[] }
          const namespace = ar[1]
          api.q = api.q || []
          if (typeof namespace === 'string') {
            cal.ns![namespace] = cal.ns![namespace] || api
            p(cal.ns![namespace] as unknown as { q: unknown[] }, ar)
            p(cal as unknown as { q: unknown[] }, ['initNamespace', namespace])
          } else p(cal as unknown as { q: unknown[] }, ar)
          return
        }
        p(cal as unknown as { q: unknown[] }, ar)
      } as CalFn)
  })(window, 'https://app.cal.com/embed/embed.js', 'init')

  window.Cal!('init', CAL_NS, { origin: 'https://app.cal.com' })
  window.Cal!.ns![CAL_NS]('ui', {
    theme: 'light',
    cssVarsPerTheme: { light: { 'cal-brand': '#000000' }, dark: { 'cal-brand': '#000000' } },
    hideEventTypeDetails: false,
    layout: 'month_view',
  })
}

/** Click handler for any Book-a-call trigger: only acts if Cal's script hasn't taken over yet. */
export function openCalFallback(e?: { preventDefault(): void }) {
  if (scriptReady) return // Cal's delegated listener on [data-cal-link] handles it
  e?.preventDefault()
  initCal()
  window.Cal!.ns![CAL_NS]('modal', { calLink: CAL_LINK, config: CAL_CONFIG })
}

/** Props to spread on any element that should open the booking pop-up. */
export const calProps = {
  'data-cal-link': CAL_LINK,
  'data-cal-namespace': CAL_NS,
  'data-cal-config': JSON.stringify(CAL_CONFIG),
  onClick: openCalFallback,
  onPointerEnter: () => initCal(),
  onFocus: () => initCal(),
}

export function scheduleCalPreload() {
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
  const go = () => initCal()
  if (idle) idle(go, { timeout: 6000 })
  else window.setTimeout(go, 4000)
}
