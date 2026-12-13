import { gsap, MQ } from '@/lib/gsap'
import { useGsap } from '@/hooks/useGsap'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { initReveals } from '@/lib/reveals'
import { CASE_CARDS } from '@/data/caseStudyCards'
import { SectionLabel } from '@/components/ui/ui'
import { Icon } from '@/components/Icon'
import { Img } from '@/components/Img'
import { TransitionLink } from '@/components/PageTransition/PageTransition'
import { useCursorTarget, StaticViewPill } from '@/components/CursorPill/CursorPill'
import { LbtLogo, PixelWhiskLogo } from './Logos'
import s from './LatestCaseStudies.module.css'

/**
 * Latest case studies (132:15579) — I5: section pinned; each next card slides up over the previous
 * (yPercent 100 → 0, scrub); the card underneath scales to 0.92 and dims to 60%. Click → case study (I13).
 */
export function LatestCaseStudies() {
  const cursor = useCursorTarget('View case study')
  const mobile = useMediaQuery(MQ.mobile)
  const ref = useGsap<HTMLElement>((_c, el) => {
    initReveals(el)
    const mm = gsap.matchMedia()
    mm.add(`${MQ.desktop} and ${MQ.motionOK}`, () => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-stack-card]', el)
      const stage = el.querySelector('[data-stack]') as HTMLElement
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: stage, start: 'center center', end: () => `+=${window.innerHeight * 0.9 * (cards.length - 1)}`, pin: el, pinSpacing: true /* parent .home-order is flex → GSAP would default this to false */, scrub: true, anticipatePin: 1, invalidateOnRefresh: true },
      })
      cards.slice(1).forEach((card, i) => {
        tl.fromTo(card, { yPercent: 100 }, { yPercent: 0 }, i)
        tl.to(cards[i], { scale: 0.92, opacity: 0.6 }, i)
      })
    })
  }, [mobile])

  return (
    <section ref={ref} id="case-studies" className={s.section} data-theme="light" data-surface aria-labelledby="lcs-title">
      <header className={`${s.header} page-x`}>
        <SectionLabel data-m="5">Case studies</SectionLabel>
        {/* SplitText honours a <br> even when CSS hides it: render the break on desktop only, remount on change */}
        <h2 key={String(mobile)} id="lcs-title" className={`${s.title} t-display-xxl`} data-m="1">
          Latest {!mobile && <br />}
          case studies
        </h2>
      </header>

      <ul className={s.stack} data-stack>
        {CASE_CARDS.map((c, i) => (
          <li key={c.slug} className={s.item} data-stack-card style={{ zIndex: i + 1 }}>
            <TransitionLink to={`/work/${c.slug}`} className={s.card} aria-label={`${c.title} case study: ${c.description}`} {...cursor}>
              <span className={s.media} data-m4>
                <Img src={c.image} alt="" sizes="(min-width: 768px) 67vw, 90vw" className={s.img} data-m4-inner="" />
              </span>
              <span className={s.shade} aria-hidden="true" />
              <span className={s.logo} aria-hidden="true">
                {c.slug === 'lil-big-things' ? <LbtLogo /> : <PixelWhiskLogo />}
              </span>
              <StaticViewPill label="View case study" className={s.cardPill} />
            </TransitionLink>
            <div className={s.meta}>
              <h3 className={s.cardTitle}>{c.title}</h3>
              <p className="t-body-small muted">{c.description}</p>
              <TransitionLink to={`/work/${c.slug}`} className={`${s.readLink} t-label`} tabIndex={-1} aria-hidden="true">
                Read case study <Icon name="arrow" size={16} />
              </TransitionLink>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
