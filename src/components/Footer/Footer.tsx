import { useGsap } from '@/hooks/useGsap'
import { initReveals } from '@/lib/reveals'
import { calProps, CAL_LINK } from '@/lib/cal'
import { EMAIL, SOCIAL, RESUME_URL } from '@/data/site'
import { CAPABILITIES } from '@/sections/home/Capabilities/Capabilities'
import { useToast } from '@/components/Toast/Toast'
import { useClock } from '@/components/ClockStrip/useClock'
import { RollText } from '@/components/RollText'
import { Icon } from '@/components/Icon'
import { OutlineArrowPill, SectionLabel, SlashLink } from '@/components/ui/ui'
import { useNavigate, useLocation } from 'react-router-dom'
import { scrollToId } from '@/lib/scrollTo'
import s from './Footer.module.css'

const SECTION_LINKS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'featured-works', label: 'Featured works' },
  { id: 'case-studies', label: 'Case studies' },
  { id: 'capabilities', label: 'Capabilities' },
]

/**
 * Footer B, "Unanim split grid" (187:31971 desktop / 465:39210 mobile). Motion: M2 · M6 · I3 · I12 · I14 · I15.
 * `project` is the case-study variant (187:31917): "Open to new projects" / "Start a project".
 */
export function Footer({ variant = 'home' }: { variant?: 'home' | 'project' }) {
  const toast = useToast()
  const time = useClock(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const ref = useGsap<HTMLElement>((_c, el) => void initReveals(el), [])

  const copyEmail = () => {
    // I14 — copy, then let the mailto: link open; show the toast
    navigator.clipboard?.writeText(EMAIL).catch(() => {})
    toast('Email copied')
  }
  const toSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    if (pathname === '/') scrollToId(id)
    else navigate(`/#${id}`)
  }

  return (
    <footer ref={ref} id="site-footer" className={s.footer} data-theme="dark" data-surface>
      <div className={s.grid}>
        <span className={s.vTop} data-m="6" aria-hidden="true" />
        <span className={s.hLine} data-m="6" aria-hidden="true" />
        <span className={s.vBottom} data-m="6" aria-hidden="true" />
        <Icon name="plus" size={16} className={s.plus} />

        <div className={s.top}>
          <SectionLabel data-m="5">Contact</SectionLabel>
          <a href={SOCIAL.email} className={s.email} onClick={copyEmail} data-m="fade">
            {EMAIL}
          </a>
        </div>

        <div className={s.availability} data-m="fade">
          <p className={s.status}>
            <span className={s.dot} aria-hidden="true" />
            <span className={s.statusText}>{variant === 'project' ? 'Open to new projects' : 'Available for work'}</span>
          </p>
          <OutlineArrowPill as="a" href={`https://cal.com/${CAL_LINK}`} {...calProps}>
            {variant === 'project' ? 'Start a project' : 'Book a 15-min call'}
          </OutlineArrowPill>
        </div>

        <nav className={s.cols} aria-label="Footer">
          <div className={s.col} data-m="fade">
            <h2 className="t-caption muted">Capabilities</h2>
            <ul>
              {CAPABILITIES.map((c) => (
                <li key={c.title}>
                  <SlashLink href="/#capabilities" onClick={toSection('capabilities')} className="t-label">
                    {c.title}
                  </SlashLink>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.col} data-m="fade" data-m-delay="0.06">
            <h2 className="t-caption muted">Social</h2>
            <ul>
              <li><SlashLink href={SOCIAL.behance} target="_blank" rel="noopener noreferrer" className="t-label">Behance</SlashLink></li>
              <li><SlashLink href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer" className="t-label">LinkedIn</SlashLink></li>
              <li><SlashLink href={SOCIAL.email} onClick={copyEmail} className="t-label">Email</SlashLink></li>
              <li>
                <SlashLink href={RESUME_URL} download="Krishnakumar-K-Resume.pdf" className={`t-label ${s.resume}`}>
                  Résumé (PDF) <Icon name="download" size={14} />
                </SlashLink>
              </li>
            </ul>
          </div>
          <div className={`${s.col} ${s.colSections}`} data-m="fade" data-m-delay="0.12">
            <h2 className="t-caption muted">Sections</h2>
            <ul>
              {SECTION_LINKS.map((l) => (
                <li key={l.id}>
                  <SlashLink href={`/#${l.id}`} onClick={toSection(l.id)} className="t-label">{l.label}</SlashLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className={s.bottom}>
          <span className={s.mono} aria-hidden="true"><span className="t-label">Kk.</span></span>
          <p className={`${s.copy} t-body-small`}>© 2026 Krishnakumar K.<span className={s.copyLong}> All rights reserved.</span></p>
          <p className={`${s.clock} t-label`}>
            <span aria-hidden="true"><RollText value={time} duration={0.3} /></span>
            <span>&nbsp; IST, India</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
