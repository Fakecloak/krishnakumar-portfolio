import type { HTMLAttributes } from 'react'
import { RollText } from '@/components/RollText'
import { SOCIAL } from '@/data/site'
import { useClock } from './useClock'
import s from './ClockStrip.module.css'

/** Clock Strip (137:2412): "Behance, LinkedIn" · "India  10:59:24". Digits roll (I15, M7 0.3s). */
export function ClockStrip({ className = '', ...rest }: { className?: string } & HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string>) {
  const time = useClock(true)
  return (
    <div {...rest} className={`${s.strip} t-label ${className}`}>
      <p className={s.social}>
        <a href={SOCIAL.behance} target="_blank" rel="noopener noreferrer" className={s.u}>Behance</a>,{' '}
        <a href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer" className={s.u}>LinkedIn</a>
      </p>
      <p className={s.place}>
        <span>India</span>
        <span aria-hidden="true"><RollText value={time} duration={0.3} /></span>
      </p>
    </div>
  )
}
