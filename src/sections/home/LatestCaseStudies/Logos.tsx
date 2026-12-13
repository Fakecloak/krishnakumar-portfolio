/** Card logo overlays (white). Assets from Figma; the LBT wordmark is live text in Figma (Clash Grotesk) — set in Geist here. */
export function LbtLogo({ className }: { className?: string }) {
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.33em' }}>
      <img src="/images/home/cs-lil-big-things-logo-mark.svg" alt="" width={37} height={55} style={{ height: '1.53em', width: 'auto' }} />
      <span style={{ font: '600 1em/1.2 var(--font-display)', letterSpacing: '-0.02em' }}>Lil Big Things</span>
    </span>
  )
}
export function PixelWhiskLogo({ className }: { className?: string }) {
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4em' }}>
      <img src="/images/home/cs-pixelwhisk-mark.svg" alt="" width={59} height={59} style={{ height: '1.63em', width: 'auto' }} />
      <img src="/images/home/cs-pixelwhisk-wordmark.svg" alt="" width={200} height={29} style={{ height: '0.8em', width: 'auto' }} />
    </span>
  )
}
