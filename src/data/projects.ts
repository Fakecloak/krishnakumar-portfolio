/** Featured works (homepage I6) — order: Zenwoods, Pulse App, Pulse Website, SEO + AEO Checker. */
export type FeaturedSlug = 'zenwoods' | 'pulse-app' | 'pulse-website' | 'seo-aeo-checker'

export type FeaturedProject = {
  slug: FeaturedSlug
  index: number
  tag: string
  title: string
  description: string
  role: string
  year: string
  image: string // images.json key
}

export const FEATURED: FeaturedProject[] = [
  {
    slug: 'zenwoods',
    index: 1,
    tag: 'Website',
    title: 'Zenwoods',
    description:
      'Website and design system for a Chennai furniture maker: 12 desktop pages and 15 mobile screens, built around one WhatsApp enquiry for the exact piece a visitor wants.',
    role: 'Web / UI UX Designer',
    year: '2026',
    image: 'home/fw-zenwoods-mockup',
  },
  {
    slug: 'pulse-app',
    index: 2,
    tag: 'Mobile app',
    title: 'Pulse App',
    description:
      'A personal project: a gym app for finding classes, comparing plans and booking a spot in a few taps, on a dark, lime-accented design system.',
    role: 'Product Designer',
    year: '2026',
    image: 'home/fw-pulse-app-mockup',
  },
  {
    slug: 'pulse-website',
    index: 3,
    tag: 'Website',
    title: 'Pulse Website',
    description:
      'The companion website to the Pulse app: plans, classes and trainers laid out to compare at a glance, on desktop and mobile.',
    role: 'Web Designer',
    year: '2026',
    image: 'home/fw-pulse-website-mockup',
  },
  {
    slug: 'seo-aeo-checker',
    index: 4,
    tag: 'Browser extension',
    title: 'SEO + AEO Checker',
    description:
      'A Chrome side panel that scores any page on SEO, AI visibility and technical health across 43 checks. Designed for Veer Manhas, CEO of Lil Big Things.',
    role: 'Product Designer',
    year: '2026',
    image: 'home/fw-seo-aeo-checker-mockup',
  },
]

export const isFeaturedSlug = (s: string | null): s is FeaturedSlug => !!s && FEATURED.some((p) => p.slug === s)
