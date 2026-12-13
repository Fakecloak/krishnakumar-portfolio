import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { ScrollTrigger } from '@/lib/gsap'
import { initReveals } from '@/lib/reveals'
import { scrollToId } from '@/lib/scrollTo'
import { useGsap } from '@/hooks/useGsap'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { CASE_STUDIES, isCaseSlug, type CaseStudy } from '@/data/caseStudies'
import { Img } from '@/components/Img'
import { Icon } from '@/components/Icon'
import { Footer } from '@/components/Footer/Footer'
import { ZoomableVisual } from '@/components/ImageZoom/ImageZoom'
import { TransitionLink } from '@/components/PageTransition/PageTransition'
import { OutlineArrowPillInner, oapClassName } from '@/components/ui/ui'
import { NotFound } from '@/pages/NotFound'
import s from './CaseStudyPage.module.css'

/** /work/:slug — Lil Big Things (187:19830 / 468:38823) and PixelWhisk (187:25750 / 468:43224). */
export function CaseStudyPage() {
  const { slug } = useParams()
  if (!isCaseSlug(slug)) return <NotFound />
  // keyed: SplitText owns the split headings, so a study → study navigation must mount fresh DOM
  return <CaseStudyView key={slug} study={CASE_STUDIES[slug]} />
}

const num = (i: number) => String(i + 1).padStart(2, '0')

function CaseStudyView({ study }: { study: CaseStudy }) {
  useDocumentMeta({
    title: `${study.title} case study — Krishnakumar K`,
    description: study.metaDescription,
    path: `/work/${study.slug}`,
    image: `/og/${study.slug}.png`,
  })
  const [active, setActive] = useState(0)

  // reveals + I10: the chapter whose section crosses the middle of the viewport is active
  const ref = useGsap<HTMLElement>((_c, root) => {
    initReveals(root)
    root.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el, i) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setActive(i),
      })
    })
  }, [])

  const goTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    // sidebar is pinned at 120; land the chapter's divider level with its top
    scrollToId(id, 120)
    history.replaceState(history.state, '', `#${id}`)
  }

  return (
    <>
      <main ref={ref} id="main" className={s.page} data-theme="dark" data-surface>
        <div className={`${s.layout} page-x`}>
          <aside className={s.sidebar} aria-label={`${study.title} overview`}>
            <div className={s.intro}>
              <p className="t-caption muted" data-m="fade">
                <TransitionLink to="/#case-studies" className={s.crumbLink}>Work</TransitionLink> / Case study
              </p>
              <h1 className={`${s.title} t-display-xl`} data-m="1">{study.title}</h1>
              <p className={`${s.summary} t-body muted`} data-m="fade" data-m-delay="0.1">{study.summary}</p>
            </div>

            <div className={s.facts}>
              <span className={s.line} data-m="6" aria-hidden="true" />
              <dl className={s.factList}>
                <div className={s.fact} data-m="fade" data-m-delay="0.1">
                  <dt className="t-caption muted">My role</dt>
                  <dd className="t-label">{study.role}</dd>
                </div>
                <div className={s.fact} data-m="fade" data-m-delay="0.15">
                  <dt className="t-caption muted">Collaborated with</dt>
                  <dd className="t-label">{study.collaborators}</dd>
                </div>
                <div className={`${s.fact} ${s.contribution}`}>
                  <dt className="t-caption muted" data-m="fade" data-m-delay="0.2">Contribution</dt>
                  <dd>
                    <ul className={s.chips}>
                      {study.contribution.map((c, i) => (
                        <li key={c} className={`${s.chip} t-caption`} data-m="5" data-m-delay={String(0.15 + i * 0.03)}>{c}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </div>

            <nav className={s.chapters} aria-label="Chapters">
              <span className={s.line} data-m="6" aria-hidden="true" />
              <ol>
                {study.chapters.map((c, i) => (
                  <li key={c.id}>
                    <a
                      href={`#${c.id}`}
                      onClick={goTo(c.id)}
                      className={`${s.chapterLink} ${i === active ? s.chapterActive : ''}`}
                      aria-current={i === active ? 'true' : undefined}
                    >
                      <span className={`${s.chapterNum} t-caption`}>{num(i)}</span>
                      <span className="t-body-small">{c.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <article className={s.story}>
            <figure className={`${s.hero} ${study.hero.video ? s.heroVideo : ''}`} data-m="fade" data-m-immediate="">
              {study.hero.video ? (
                <iframe
                  className={s.heroImg}
                  src={`https://www.youtube-nocookie.com/embed/${study.hero.video}?rel=0`}
                  title={study.hero.alt}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <Img src={study.hero.src} alt={study.hero.alt} sizes="(min-width: 768px) 848px, 92vw" priority className={s.heroImg} />
              )}
            </figure>

            {study.chapters.map((c, i) => (
              <section key={c.id} id={c.id} className={s.chapter} data-chapter aria-labelledby={`${c.id}-title`}>
                <span className={s.line} data-m="6" aria-hidden="true" />
                <header className={s.heading}>
                  <p className="t-caption muted" data-m="fade">{num(i)}</p>
                  <h2 id={`${c.id}-title`} className={`${s.chapterTitle} t-display-l`} data-m="1">{c.title}</h2>
                  <p className={`${s.subtitle} t-heading muted`} data-m="fade" data-m-delay="0.1">{c.subtitle}</p>
                </header>
                <div className={s.body}>
                  {c.body.map((p) => (
                    <p key={p.slice(0, 24)} className="t-body" data-m="2">{p}</p>
                  ))}
                </div>
                {c.visual && <ZoomableVisual visual={c.visual} />}
              </section>
            ))}

            <section className={s.credits} aria-labelledby="credits-title">
              <span className={s.line} data-m="6" aria-hidden="true" />
              <h2 id="credits-title" className={`${s.creditsTitle} t-heading`} data-m="fade">Credits</h2>
              <div className={s.creditsBody}>
                <p className="t-body-small muted" data-m="fade">{study.credits.body}</p>
                <a href={study.credits.link.href} target="_blank" rel="noopener noreferrer" className={`${s.creditLink} t-label`} data-m="fade">
                  {study.credits.link.label}
                  <Icon name="arrow" size={16} className={s.creditArrow} />
                </a>
              </div>
            </section>
          </article>
        </div>

        <section className={`${s.next} page-x`} aria-labelledby="next-title">
          <span className={s.line} data-m="6" aria-hidden="true" />
          <div className={s.nextRow}>
            <div className={s.nextText}>
              <p className="t-caption muted" data-m="fade">Next case study</p>
              <h2 id="next-title" className={`${s.nextTitle} t-display-xxl`} data-m="1">{study.next.title}</h2>
            </div>
            <TransitionLink to={`/work/${study.next.slug}`} className={`${oapClassName} ${s.nextPill}`} data-m="5">
              <OutlineArrowPillInner>Read case study</OutlineArrowPillInner>
            </TransitionLink>
          </div>
          <TransitionLink to={`/work/${study.next.slug}`} className={s.nextImage} data-m4 aria-label={`Read the ${study.next.title} case study`} tabIndex={-1}>
            <Img src={study.next.image} alt={study.next.alt} sizes="(min-width: 768px) 92vw, 92vw" className={s.nextImg} data-m4-inner="" />
          </TransitionLink>
        </section>
      </main>
      <Footer variant="project" />
    </>
  )
}
