import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Icon } from '@/components/Icon'
import s from './ui.module.css'

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { size?: 'default' | 'large' }
type AProps = AnchorHTMLAttributes<HTMLAnchorElement> & { size?: 'default' | 'large' }

/** Pill Button (137:2372). Solid; colours follow the colour mode. Hover dims to 86%. */
export const PillButton = forwardRef<HTMLButtonElement, BtnProps>(function PillButton({ size = 'default', className = '', ...rest }, ref) {
  return <button ref={ref} type="button" className={`${s.pill} ${size === 'large' ? s.pillLarge : ''} t-label ${className}`} {...rest} />
})
/** For other link components (e.g. TransitionLink) that should look like a Pill Button. */
export const pillClassName = s.pill
export function PillLink({ size = 'default', className = '', ...rest }: AProps) {
  return <a className={`${s.pill} ${size === 'large' ? s.pillLarge : ''} t-label ${className}`} {...rest} />
}

/** Outline Arrow Pill (137:2387): outline pill + solid arrow circle; hover fills the pill, arrow nudges +4. */
export function OutlineArrowPill({ children, as = 'button', className = '', ...rest }: { children: ReactNode; as?: 'button' | 'a'; className?: string } & Record<string, unknown>) {
  const inner = <OutlineArrowPillInner>{children}</OutlineArrowPillInner>
  if (as === 'a') return <a className={`${s.oap} ${className}`} {...rest}>{inner}</a>
  return <button type="button" className={`${s.oap} ${className}`} {...rest}>{inner}</button>
}

/** For other link components (e.g. TransitionLink): put `oapClassName` on the link and this inside it. */
export const oapClassName = s.oap
export function OutlineArrowPillInner({ children }: { children: ReactNode }) {
  return (
    <>
      <span className={`${s.oapLabel} t-label`}>{children}</span>
      <span className={s.oapCircle} aria-hidden="true">
        <Icon name="arrow" size={16} className={s.arrow} />
      </span>
    </>
  )
}

/** Section Label (137:2406): glass pill with an empty chip and a label. */
export function SectionLabel({ children, className = '', ...rest }: { children: ReactNode; className?: string } & Record<string, unknown>) {
  return (
    <p className={`${s.sectionLabel} ${className}`} {...rest}>
      <span className={s.chip} aria-hidden="true" />
      <span className="t-label">{children}</span>
    </p>
  )
}

/** Menu / footer text link with the I12 "/ " prefix that slides in on hover/focus. */
export const SlashLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { current?: boolean }>(function SlashLink(
  { children, className = '', current, ...rest },
  ref,
) {
  return (
    <a ref={ref} className={`${s.slash} ${current ? s.slashCurrent : ''} ${className}`} aria-current={current ? 'true' : undefined} {...rest}>
      <span className={s.slashPrefix} aria-hidden="true">/&nbsp;</span>
      <span className={s.slashLabel}>{children}</span>
    </a>
  )
})
export const SlashButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function SlashButton({ children, className = '', ...rest }, ref) {
  return (
    <button ref={ref} type="button" className={`${s.slash} ${className}`} {...rest}>
      <span className={s.slashPrefix} aria-hidden="true">/&nbsp;</span>
      <span className={s.slashLabel}>{children}</span>
    </button>
  )
})

/** Body link: underline draws in from the left (scaleX 0 → 1, 0.3s). */
export function UnderlineLink({ className = '', ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={`${s.underline} ${className}`} {...rest} />
}

/** Link · Arrow (137:2405): label + 16px arrow; arrow moves +3px on hover. */
export function ArrowLink({ children, className = '', ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={`${s.arrowLink} t-label ${className}`} {...rest}>
      <span>{children}</span>
      <Icon name="arrow" size={16} className={s.arrow} />
    </a>
  )
}

/** Year Badge (137:2410) / small pills. */
export function Badge({ children, variant = 'inverse', className = '' }: { children: ReactNode; variant?: 'inverse' | 'outline' | 'chip'; className?: string }) {
  return <span className={`${s.badge} ${s[`badge_${variant}`]} t-caption ${className}`}>{children}</span>
}
