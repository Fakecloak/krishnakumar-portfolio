import type { FeaturedSlug } from './projects'

/** Hero slides (Figma 132:16395). Only the title shows, on hover (desktop). Descriptions are kept for the slide labels' context but not displayed. */
export type Slide = {
  id: string
  title: string
  description: string
  image: string
  alt: string
  target: { kind: 'panel'; slug: FeaturedSlug } | { kind: 'route'; to: string }
  mobile: boolean
}

export const SLIDES: Slide[] = [
  {
    id: 'lil-big-things',
    title: 'Lil Big Things: work progress, made clear',
    description: 'Making work progress clear for teams and customers.',
    image: 'home/cs-lil-big-things-image',
    alt: 'Lil Big Things dashboard on a laptop',
    target: { kind: 'route', to: '/work/lil-big-things' },
    mobile: false,
  },
  {
    id: 'zenwoods',
    title: 'Zenwoods: furniture made your way',
    description: 'A website for a Chennai furniture maker, built around one WhatsApp enquiry.',
    image: 'home/slide-zenwoods',
    alt: 'Zenwoods website on a laptop in a living room',
    target: { kind: 'panel', slug: 'zenwoods' },
    mobile: true,
  },
  {
    id: 'pulse-app',
    title: 'Pulse: from browsing to booked',
    description: 'A gym app for classes, plans and bookings.',
    image: 'home/slide-pulse-app',
    alt: 'Pulse gym app on a phone',
    target: { kind: 'panel', slug: 'pulse-app' },
    mobile: true,
  },
  {
    id: 'pulse-website',
    title: 'Pulse: plans and classes, side by side',
    description: 'The companion website for desktop and mobile.',
    image: 'home/slide-pulse-website',
    alt: 'Pulse gym website on a laptop',
    target: { kind: 'panel', slug: 'pulse-website' },
    mobile: true,
  },
  {
    id: 'seo-aeo-checker',
    title: 'SEO + AEO Checker',
    description: 'A Chrome side panel for search and AI visibility.',
    image: 'home/slide-seo-aeo-checker',
    alt: 'SEO + AEO Checker Chrome side panel on a laptop',
    target: { kind: 'panel', slug: 'seo-aeo-checker' },
    mobile: true,
  },
  {
    id: 'pixelwhisk',
    title: 'PixelWhisk: from request to delivery',
    description: 'A clearer way to manage website development, from request to delivery.',
    image: 'home/cs-pixelwhisk-scene',
    alt: 'PixelWhisk dashboard on a laptop',
    target: { kind: 'route', to: '/work/pixelwhisk' },
    mobile: false,
  },
]
