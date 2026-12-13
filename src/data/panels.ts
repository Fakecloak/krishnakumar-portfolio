import type { FeaturedSlug } from './projects'

/** Featured work panel content (Figma 446:21468, 212:8286, 213:9760, 216:12985) — copy verbatim. */
export type PanelContent = {
  name: string // header "./ <name>"
  category: string
  title: string
  description: string
  live?: { label: string; href: string }
  facts: { label: string; value: string; link?: { label: string; href: string } }[]
  screens: { src: string; alt: string }[]
}

const p = (slug: string, files: [string, string][]) => files.map(([f, alt]) => ({ src: `panels/${slug}/${f}`, alt }))

export const PANELS: Record<FeaturedSlug, PanelContent> = {
  zenwoods: {
    name: 'Zenwoods',
    category: 'Website',
    title: 'A made-to-order furniture website, built around one WhatsApp enquiry.',
    description:
      'Zenwoods makes customisable wooden furniture to order in Chennai. I designed the website and its design system: 12 desktop pages, 15 mobile screens and an enquiry flow that sends a pre-filled WhatsApp message for the exact size, fabric and finish a visitor picks. No cart, no prices, no guesswork.',
    // the owner confirmed zenwoods.in (Figma had zenwood.in, without the "s")
    live: { label: 'Visit live site', href: 'https://zenwoods.in' },
    facts: [
      { label: 'Role', value: 'Web / UI UX Designer' },
      { label: 'Platform', value: 'Responsive website, desktop and mobile' },
      { label: 'Client', value: 'Zenwoods, Chennai' },
    ],
    screens: p('zenwoods', [
      ['01-hero-mockup', 'Zenwoods website on a laptop'],
      ['02-home-hero', 'Homepage hero'],
      ['03-home-collections', 'Homepage collections section'],
      ['04-home-featured-designs', 'Homepage featured designs section'],
      ['05-home-process', 'Homepage process section'],
      ['06-home-testimonials', 'Homepage testimonials section'],
      ['07-product-page', 'Product page'],
      ['08-enquiry-panel', 'Enquiry panel with WhatsApp message preview'],
      ['09-mobile-screens', 'Four mobile screens: homepage, product page, enquiry sheet, menu'],
      ['10-design-system-foundations', 'Design system foundations: colours, type and components'],
    ]),
  },
  'pulse-app': {
    name: 'Pulse',
    category: 'Mobile app',
    title: 'Fitness that gets you from browsing to booked in a few taps.',
    description:
      'A personal project to practise end-to-end product design: a gym app for finding classes, comparing membership plans and booking a spot. I designed the flows, four core screens and a compact dark design system with a single lime accent, then a matching website.',
    facts: [
      { label: 'Role', value: 'Product / UI UX Designer' },
      { label: 'Platform', value: 'iOS and Android app' },
    ],
    screens: p('pulse-app', [
      ['01-hero-mockup', 'Pulse app on a phone'],
      ['02-screens-first-view', 'Plans and membership, classes and checkout screens'],
      ['03-screens-full-length', 'Four full-length app screens'],
      ['04-colours-and-type', 'Colours and type'],
      ['05-components', 'Design system components'],
    ]),
  },
  'pulse-website': {
    name: 'Pulse',
    category: 'Website',
    title: 'A gym website that makes plans and classes easy to compare.',
    description:
      'The companion website to the Pulse app, on the same design system. Plans, classes, trainers and member results are laid out so visitors can compare options and book a class without hunting for details. A personal project, designed for desktop and mobile.',
    facts: [
      { label: 'Role', value: 'Web / UI UX Designer' },
      { label: 'Platform', value: 'Responsive website, desktop and mobile' },
    ],
    screens: p('pulse-website', [
      ['01-hero-mockup', 'Pulse website on a laptop'],
      ['02-desktop-hero', 'Desktop hero'],
      ['03-desktop-section-2', 'Desktop section 2'],
      ['04-desktop-section-3', 'Desktop section 3'],
      ['05-desktop-section-4', 'Desktop section 4'],
      ['06-desktop-section-5', 'Desktop section 5'],
      ['07-desktop-closing', 'Desktop closing section'],
      ['08-mobile-screens', 'Four mobile screens'],
      ['09-colours-and-type', 'Colours and type'],
      ['10-components', 'Design system components'],
    ]),
  },
  'seo-aeo-checker': {
    name: 'SEO + AEO Checker',
    category: 'Browser extension',
    title: 'Audit any page for search and AI visibility without leaving it.',
    description:
      'A Chrome side panel that audits the page you’re on across 43 checks. It scores SEO, AI visibility and technical health, ranks the issues worth fixing first, and explains each one with a fix you can copy into the page. I designed all seven panel states, from first scan to keyword analysis.',
    facts: [
      { label: 'Role', value: 'Product / UI UX Designer' },
      { label: 'Platform', value: 'Chrome extension' },
      { label: 'Made for', value: 'Veer Manhas, CEO and Founder - ', link: { label: 'Lil Big Things', href: 'https://www.lilbigthings.com/' } },
    ],
    screens: p('seo-aeo-checker', [
      ['01-hero-mockup', 'SEO + AEO Checker on a laptop'],
      ['02-overview-seo-ai-technical', 'Overview, SEO, AI and Technical panels'],
      ['03-loading-and-popups', 'Loading state and pop-ups'],
    ]),
  },
}
