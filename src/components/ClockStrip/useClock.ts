import { useEffect, useState } from 'react'

/** India time (IST), ticking every second. Returns "HH:MM:SS". */
export function useClock(withSeconds = true) {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: withSeconds ? '2-digit' : undefined,
      hour12: false,
    }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    let id: number
    const loop = () => {
      setT(fmt())
      id = window.setTimeout(loop, 1000 - (Date.now() % 1000))
    }
    id = window.setTimeout(loop, 1000 - (Date.now() % 1000))
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withSeconds])
  return t
}
