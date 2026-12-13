import type { CSSProperties, ImgHTMLAttributes } from 'react'
import manifest from '@/data/images.json'

type Entry = { w: number; h: number; widths: number[]; alpha: boolean }
const M = manifest as Record<string, Entry>

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  /** Key relative to assets-src without extension, e.g. "home/slide-zenwoods". */
  src: string
  alt: string
  /** CSS sizes attribute; defaults to full viewport width. */
  sizes?: string
  priority?: boolean
  fit?: CSSProperties['objectFit']
  /** Extra attrs for the M3/M4 hooks */
  inner?: boolean
}

/**
 * Responsive AVIF/WebP picture with explicit width/height (CLS-safe) and lazy loading.
 * SVG keys (ending in .svg) render a plain <img>.
 */
export function Img({ src, alt, sizes = '100vw', priority, fit = 'cover', inner, className, style, ...rest }: Props) {
  if (src.endsWith('.svg')) {
    return <img src={`/images/${src}`} alt={alt} className={className} style={style} loading={priority ? 'eager' : 'lazy'} decoding="async" {...rest} />
  }
  const e = M[src]
  if (!e) {
    if (import.meta.env.DEV) console.warn('[Img] missing manifest entry', src)
    return <span role="img" aria-label={alt} className={className} style={{ ...style, background: 'var(--color-bg-chip)' }} />
  }
  const set = (fmt: string) => e.widths.map((w) => `/images/${src}-${w}.${fmt} ${w}w`).join(', ')
  const largest = e.widths[e.widths.length - 1]
  return (
    <picture style={{ display: 'contents' }}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={`/images/${src}-${largest}.webp`}
        alt={alt}
        data-m-inner={inner ? '' : undefined}
        width={e.w}
        height={e.h}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={className}
        style={{ objectFit: fit, ...style }}
        {...rest}
      />
    </picture>
  )
}
