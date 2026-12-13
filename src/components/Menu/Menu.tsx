import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { gsap, Flip, MQ, prefersReducedMotion } from '@/lib/gsap'
import { useOverlay } from '@/hooks/useOverlay'
import { useSurface } from '@/hooks/useSurface'
import { calProps } from '@/lib/cal'
import { scrollToId } from '@/lib/scrollTo'
import { SOCIAL } from '@/data/site'
import { Icon } from '@/components/Icon'
import { PillButton, SlashLink } from '@/components/ui/ui'
import s from './Menu.module.css'

/** Homepage sections in page order, used to find the one in view. Ones not in the menu mark nothing. */
const TRACKED = ['introduction', 'featured-works', 'case-studies', 'capabilities', 'site-footer'] as const

/** The menu entry for what's in view: 'home' at the hero, a section id, or null (a section the menu doesn't list). */
function sectionInView(): string | null {
  const line = window.innerHeight * 0.4
  let current: string = 'home'
  for (const id of TRACKED) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top <= line) current = id
  }
  return current === 'home' || PAGES.some((p) => p.id === current) ? current : null
}

const PAGES = [
  { label: 'Homepage', to: '/', id: null },
  { label: 'Introduction', to: '/#introduction', id: 'introduction' },
  { label: 'Featured works', to: '/#featured-works', id: 'featured-works' },
  { label: 'Case studies', to: '/#case-studies', id: 'case-studies' },
] as const

/**
 * Menu Bar (138:2358) → Menu Panel (138:2359), I2.
 * Desktop: fixed top-centre bar morphs into the panel with Flip (0.6s expo.out); scrim to 50% (0.4s);
 * links rise (stagger 0.05). Close reverses in 0.45s power3.in. Mobile: full-screen drop-down (yPercent -100 → 0, 0.6s).
 * Esc / click outside closes; focus returns to the trigger.
 */
export function Menu() {
  const [open, setOpen] = useState(false)
  const [mobile, setMobile] = useState(() => window.matchMedia(MQ.mobile).matches)
  const shell = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const { surface } = useSurface(50)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const flipState = useRef<Flip.FlipState | null>(null)
  const closing = useRef(false)
  const flipTween = useRef<gsap.core.Timeline | null>(null)
  const itemsTween = useRef<gsap.core.Tween | null>(null)
  const [here, setHere] = useState<string | null>('home')

  useEffect(() => {
    const m = window.matchMedia(MQ.mobile)
    const on = () => setMobile(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])

  // Close when the route changes
  useEffect(() => setOpen(false), [pathname])

  // Lets other fixed UI (the Book a call card / pill) step aside while the menu is open.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    return () => document.documentElement.classList.remove('menu-open')
  }, [open])

  const toggle = (next: boolean) => {
    if (next) {
      setHere(pathname === '/' ? sectionInView() : null)
      if (!mobile && shell.current) flipState.current = Flip.getState(shell.current)
      setOpen(true)
      return
    }
    if (!open || closing.current) return
    // Desktop: fade the links out first, then shrink the panel. Unmounting them at once left an empty
    // glass panel hanging at full size before it started to shrink.
    if (!mobile && body.current && !prefersReducedMotion()) {
      closing.current = true
      itemsTween.current?.kill()
      gsap.to(scrim.current, { autoAlpha: 0, duration: 0.35, ease: 'power2.out' })
      gsap.to(body.current.querySelectorAll('[data-menu-item]'), {
        autoAlpha: 0,
        yPercent: -40,
        duration: 0.12,
        ease: 'power2.in',
        overwrite: true,
        onComplete: () => {
          closing.current = false
          if (shell.current) flipState.current = Flip.getState(shell.current)
          setOpen(false)
        },
      })
      return
    }
    if (!mobile && shell.current) flipState.current = Flip.getState(shell.current)
    setOpen(false)
  }

  // Desktop morph
  useLayoutEffect(() => {
    if (mobile || !shell.current || !flipState.current) return
    const reduce = prefersReducedMotion()
    const st = flipState.current
    flipState.current = null
    if (reduce) {
      gsap.fromTo(body.current, { autoAlpha: open ? 0 : 1 }, { autoAlpha: open ? 1 : 0, duration: 0.2 })
      gsap.to(scrim.current, { autoAlpha: open ? 1 : 0, duration: 0.2 })
      return
    }
    // closing eases out too, so the panel starts shrinking straight away
    flipTween.current?.kill()
    flipTween.current = Flip.from(st, {
      // closing eases out too, so the panel starts collapsing on the first frame
      duration: open ? 0.6 : 0.45,
      ease: 'expo.out',
      nested: true,
      props: 'borderRadius',
    })
    if (open) gsap.to(scrim.current, { autoAlpha: 1, duration: 0.4, ease: 'expo.out' })
    else gsap.to(scrim.current, { autoAlpha: 0, duration: 0.25, ease: 'power2.out', overwrite: true })
    if (open) {
      itemsTween.current = gsap.fromTo(
        body.current!.querySelectorAll('[data-menu-item]'),
        { yPercent: 100, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05, delay: 0.1 },
      )
    }
  }, [open, mobile])

  // Mobile drop-down
  useLayoutEffect(() => {
    if (!mobile || !sheet.current) return
    const reduce = prefersReducedMotion()
    if (open) {
      gsap.set(sheet.current, { autoAlpha: 1 })
      if (reduce) gsap.fromTo(sheet.current, { opacity: 0 }, { opacity: 1, duration: 0.2 })
      else {
        gsap.fromTo(sheet.current, { yPercent: -100 }, { yPercent: 0, duration: 0.6, ease: 'expo.out', overwrite: true })
        gsap.fromTo(sheet.current.querySelectorAll('[data-menu-item]'), { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05, delay: 0.15 })
      }
    } else {
      // overwrite: a quick close must stop the opening slide, or it pulls the sheet back down
      gsap.to(sheet.current, reduce ? { autoAlpha: 0, duration: 0.2, overwrite: true } : { yPercent: -100, duration: 0.45, ease: 'power3.in', overwrite: true, onComplete: () => void gsap.set(sheet.current, { autoAlpha: 0 }) })
    }
  }, [open, mobile])

  useOverlay(open, () => toggle(false), mobile ? sheet : shell, { lockScroll: mobile, returnTo: mobile ? mobileTrigger : trigger })

  const go = (to: string, id: string | null) => (e: React.MouseEvent) => {
    e.preventDefault()
    toggle(false)
    if (pathname === '/' && (id ? scrollToId(id) : (window.scrollTo({ top: 0, behavior: 'smooth' }), true))) return
    navigate(to)
  }

  const links = (big: boolean) => (
    <>
      <p className={`t-caption ${s.label}`}>Menu</p>
      <ul className={big ? s.pagesBig : s.pages}>
        {PAGES.map((p) => (
          <li key={p.label} className={s.mask}>
            <SlashLink
              href={p.to}
              onClick={go(p.to, p.id)}
              className={`${big ? s.linkBig : `${s.link} t-heading`} ${here !== null && (p.id ?? 'home') !== here ? s.muted : ''}`}
              data-menu-item
              current={(p.id ?? 'home') === here}
            >
              {p.label}
            </SlashLink>
          </li>
        ))}
        <li className={s.mask}>
          <SlashLink href="https://cal.com/krishnakumar-5n8rxx/15min" {...calProps} className={`${big ? s.linkBig : `${s.link} t-heading`} ${here !== null ? s.muted : ''}`} data-menu-item>
            Contact
          </SlashLink>
        </li>
      </ul>
      <hr className={s.divider} />
      <p className={`t-caption ${s.label}`}>Social</p>
      <ul className={s.social}>
        <li className={s.mask}><SlashLink href={SOCIAL.behance} target="_blank" rel="noopener noreferrer" className="t-body" data-menu-item>Behance</SlashLink></li>
        <li className={s.mask}><SlashLink href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer" className="t-body" data-menu-item>LinkedIn</SlashLink></li>
        <li className={s.mask}><SlashLink href={SOCIAL.email} className="t-body" data-menu-item>Email</SlashLink></li>
      </ul>
      <PillButton size="large" className={s.cta} {...calProps} data-menu-item>
        Book a 15-min call
      </PillButton>
    </>
  )

  return (
    <>
      {/* Desktop / tablet: fixed glass bar → panel */}
      <div ref={scrim} className={s.scrim} onClick={() => toggle(false)} aria-hidden="true" />
      <div ref={shell} className={`${s.shell} ${open ? s.open : ''}`} data-theme={open ? 'dark' : surface} data-intro="nav">
        <div className={s.bar}>
          <button
            ref={trigger}
            type="button"
            className={s.barButton}
            aria-expanded={open}
            aria-controls="menu-panel"
            onClick={() => toggle(!open)}
          >
            <span className="t-label">Menu</span>
            <Icon name={open ? 'x' : 'menu'} size={22} />
          </button>
          {open && (
            <PillButton className={s.closePill} onClick={() => toggle(false)}>
              Close
            </PillButton>
          )}
        </div>
        {open && !mobile && (
          <div ref={body} id="menu-panel" className={s.body} role="dialog" aria-label="Menu">
            {links(false)}
          </div>
        )}
      </div>

      {/* Mobile: menu button (top bar) + full-screen sheet */}
      <button
        ref={mobileTrigger}
        type="button"
        className={s.mobileButton}
        aria-expanded={open}
        aria-controls="menu-sheet"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => toggle(!open)}
        data-intro="nav"
      >
        <Icon name={open ? 'x' : 'menu'} size={20} />
      </button>
      <div ref={sheet} id="menu-sheet" className={s.sheet} data-theme="dark" role="dialog" aria-modal="true" aria-label="Menu" hidden={!mobile}>
        <div className={s.sheetInner}>
          {/* Figma 467:38798 keeps the logo visible over the open menu */}
          <a href="/" className={s.sheetLogo} aria-label="Krishnakumar K — homepage" onClick={go('/', null)}>
            <span className="t-label logo-mark" aria-hidden="true" />
          </a>
          <button type="button" className="sr-only" onClick={() => toggle(false)}>Close menu</button>
          {mobile && links(true)}
        </div>
      </div>
    </>
  )
}
