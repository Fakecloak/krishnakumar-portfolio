/**
 * H1 page-load timing. The black cover only plays on the first visit of a session;
 * later visits (and later route changes) "skip straight to 0.4s", so every intro cue is shifted earlier by 0.4s.
 */
const KEY = 'kk:visited'
export const isFirstVisit = (() => {
  try {
    return !sessionStorage.getItem(KEY)
  } catch {
    return false
  }
})()
let firstViewDone = !isFirstVisit

export function markVisited() {
  try {
    sessionStorage.setItem(KEY, '1')
  } catch {
    /* private mode */
  }
  // anything mounted after the first page view uses the shortened timeline
  window.setTimeout(() => (firstViewDone = true), 2500)
}
/** Convert a board time (seconds from page load) to a delay for this view. */
export const cue = (t: number) => Math.max(0, firstViewDone ? t - 0.4 : t)
