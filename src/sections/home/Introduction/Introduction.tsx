import { useGsap } from '@/hooks/useGsap'
import { initReveals } from '@/lib/reveals'
import { SectionLabel } from '@/components/ui/ui'
import { Img } from '@/components/Img'
import s from './Introduction.module.css'

const EXPERIENCE = [
  { when: '2025 — Now', role: 'Creative/Product Designer', org: 'Lil Big Things' },
  { when: '2024 — 2025', role: 'Creative Design Intern', org: 'Lil Big Things' },
]

/** Introduction (142:2630 desktop / 465:37904 mobile). Motion: M5 · M1 · M2 · M3 · M4 · M6. */
export function Introduction() {
  const ref = useGsap<HTMLElement>((_c, el) => void initReveals(el), [])
  return (
    <section ref={ref} id="introduction" className={s.section} data-theme="light" data-surface aria-labelledby="intro-statement">
      <div className={s.grid}>
        <figure className={s.image} data-m="3" data-m4>
          <Img src="home/intro-image-grayscale" alt="Krishnakumar K, smiling, in a brightly lit store" sizes="(min-width: 768px) 50vw, 90vw" inner className={s.img} />
        </figure>
        <div className={s.content}>
          <SectionLabel data-m="5">Introduction</SectionLabel>
          <div className={s.column}>
            <p id="intro-statement" className={`${s.statement} t-display-xl`} data-m="2">
              <span className={s.indent} aria-hidden="true" />I’m Krishnakumar, a web and product designer. I turn complex requirements into clear, easy-to-use products.
            </p>
            <div className={s.body}>
              <p className="t-body" data-m="2">
                I own the work end to end: requirements, user flows, wireframes, final UI and the design system, then I stay with developers until it ships.
              </p>
              <p className={`t-body ${s.mobileOnly}`} data-m="2">
                Outside client work, I draw illustrations and make short motion pieces.
              </p>
              <div className={s.experience}>
                <h2 className="t-caption muted">Experience</h2>
                <ul data-m6-group>
                  {EXPERIENCE.map((e) => (
                    <li key={e.when} className={s.row}>
                      <span className={s.line} data-m="6" aria-hidden="true" />
                      <span className="t-body-small muted">{e.when}</span>
                      <span className={s.role}>
                        <span className="t-label">{e.role}</span>
                        <span className="t-body-small muted">{e.org}</span>
                      </span>
                    </li>
                  ))}
                  <li className={s.lastLine} aria-hidden="true">
                    <span className={s.line} data-m="6" />
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
