/** Site-wide constants. Social URLs carried over from the V1 site. */
/** Set in .env (VITE_SITE_URL). */
export const SITE_URL: string = import.meta.env.VITE_SITE_URL
export const EMAIL = 'krishnakumar.191104@gmail.com'
export const SOCIAL = {
  behance: 'https://www.behance.net/krishnakumar567/projects',
  linkedin: 'https://www.linkedin.com/in/krishnakumar19/',
  email: `mailto:${EMAIL}`,
} as const
export const RESUME_URL = '/resume.pdf'

/** Homepage section anchors used by the menu and footer. */
export const SECTIONS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'featured-works', label: 'Featured works' },
  { id: 'case-studies', label: 'Case studies' },
  { id: 'capabilities', label: 'Capabilities' },
] as const
