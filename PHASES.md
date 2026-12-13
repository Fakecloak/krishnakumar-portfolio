# Portfolio V2 — build brief, split into phases

Run one phase per session (or per message). Each phase prompt is self-contained: paste the **Shared context** block first, then the phase.
Status reflects the repo at `/Users/krishnakumar/portfolio/DEV`, branch `feat/portfolio-v2` (committed locally, not pushed).

| Phase | Scope | Status |
|---|---|---|
| 0 | Setup, tokens, motion library | ✅ Done |
| 1 | Shared components | ✅ Done (1 small gap, see Phase 1) |
| 2 | Compile + homepage desktop | ✅ Done, compared at 1440 |
| 3 | Homepage mobile | ✅ Done, compared at 390; checked 360/768/1024/1920 |
| 4 | Featured work panels | ✅ Done, compared at 1440 and 390; checked 768 |
| 5 | Case studies + image zoom | ✅ Done, compared at 1440 and 390; checked 768/1024 |
| 6 | 404 | ✅ Done, compared at 1440 and 390 |
| 7 | SEO, performance, accessibility | ✅ Done; mobile performance 82–86 (below the 90 target, see notes) |
| 8 | Final QA and handover | ✅ Done, see HANDOVER.md |

---

## Shared context (paste before every phase)

```text
Project: Portfolio V2 for Krishnakumar K (web & product designer). Build pixel-close to Figma, responsive 360–1920px, accessible, with motion from the Figma Motion & interactions board.

Repo: /Users/krishnakumar/portfolio/DEV, branch feat/portfolio-v2 (remote: github.com/krishna191104/krishnakumar-portfolio). Host: Vercel, static. No CMS.
Stack: React 19 + Vite 7 + TypeScript, React Router 7, CSS Modules + CSS variables (src/styles/tokens.css), GSAP 3 (ScrollTrigger, SplitText, Flip, ScrollToPlugin) via src/lib/gsap.ts. Use gsap.matchMedia for breakpoints/reduced motion and gsap.context (src/hooks/useGsap.ts) with cleanup. Fonts: Geist (display) + Inter (body) via @fontsource-variable.

Figma file key vLDS3v5VhB6KCaXRAlJoLz (page "Portfolio"). Ignore the Archive page.
Motion board 473:46637 is the source of truth for every animation.
Extracted specs already exist in .figma/specs/*.md (system, home-top, home-bottom, panels, cs-lil-big-things, cs-pixelwhisk, mobile, mockups) and screenshots in .figma/shots/. Read those before calling Figma; only call get_screenshot to compare.

Existing building blocks — reuse, don't duplicate:
- Reveals: data-m="1|2|3|5|6|fade", data-m4 (src/lib/reveals.ts → initReveals)
- Images: originals in assets-src/ → `npm run images` → <Img src="folder/name" /> (manifest src/data/images.json)
- UI: src/components/ui (PillButton, OutlineArrowPill, SectionLabel, SlashLink, UnderlineLink, ArrowLink, Badge), Icon, RollText, Toast, ClockStrip, Menu, Header, BookCallCard, CursorPill, PageTransition (TransitionLink), Footer, FeaturedPanel
- Hooks: useOverlay (Esc, focus trap, scroll lock), useSurface, useProjectPanel, useDocumentMeta
- Cal.com: src/lib/cal.ts (calProps) for cal.com/krishnakumar-5n8rxx/15min, theme light, brand black

Quality bar: semantic HTML, visible focus ring, Esc closes overlays and returns focus, alt text, contrast. prefers-reduced-motion → every animation is a 0.2s fade; slideshow and parallax stop. Animate transform/opacity/filter only. Lazy images, AVIF/WebP with width/height, ScrollTrigger.refresh after image load.

Working rules: after each page, compare against the Figma screenshot (desktop 1440, mobile 390) in the browser preview and fix differences. Commit in small steps on feat/portfolio-v2 with clear messages. Don't push without asking. End by listing anything unmatched or needing my input.
```

---

## Phase 0 — Setup, tokens, motion library ✅

```text
Set up the Vite + React + TS project on feat/portfolio-v2, replacing the V1 site. Generate src/styles/tokens.css from the Figma variables (Light/Dark colour modes; Desktop/Tablet ≤1199/Mobile ≤767 size modes) and the "Portfolio V2/*" text styles. Create src/lib/gsap.ts with the Motion board tokens (durations fast .25 / base .6 / reveal 1.1 / panel .8 open .5 close; eases expo.out, power3.inOut, power3.in; staggers words .03 / lines .08 / items .1; start "top 85%"; travel 40 desktop / 20 mobile) and src/lib/reveals.ts for M1–M7. Add the image pipeline (scripts/optimize-images.mjs → public/images AVIF/WebP + manifest) and vercel.json SPA rewrite.
```
Done. Nothing more to do here.

## Phase 1 — Shared components ✅

```text
Build the Components v2 set (Figma 137:2332): Pill Button, Outline Arrow Pill, Link (Arrow / Underline / Slash with I12 hover "/ " prefix), Section Label, Clock Strip (I15 live IST clock, digit roll), Menu Bar → Menu Panel (I2 Flip morph, scrim, Esc/click-outside, focus return; mobile full-screen drop-down), Book a Call Card (I1: fixed top-right, Surface Dark/Light from the section's data-theme, hides when footer is in view; opens Cal.com popup), View Pill (I4 cursor-follow via quickTo), Toast (I14), Image fallback, page loader (H1 first-visit black fade) and page transition (I13). Footer: email click copies + opens mailto + "Email copied" toast; "Résumé (PDF)" is <a href="/resume.pdf" download>.

Remaining gaps to close in this phase:
1. Footer needs a `variant` prop: homepage = "Available for work" + "Book a 15-min call"; case studies = "Open to new projects" + "Start a project".
2. ~~On mobile, hide the Book a call pill while the menu is open.~~ Done in Phase 2 (hidden on every breakpoint, as in the Figma menu-open state).
```

## Phase 2 — Compile, then homepage desktop 🟡

```text
The homepage code exists (src/pages/Home.tsx, src/sections/home/*) but has never been compiled or viewed. src/App.tsx imports pages/CaseStudyPage and pages/NotFound, which don't exist yet — stub them so the app builds.

1. Run `npm run typecheck` and `npm run build`; fix every error.
2. Add .claude/launch.json for `npm run dev` and open it in the browser preview at 1440×900.
3. Compare each section against Figma Homepage 142:2588 (.figma/shots + specs home-top.md / home-bottom.md) and fix differences:
   - Hero (H1): first-visit black → page fade, nav fades in, heading builds word by word, slides loop horizontally (~40px/s); hover pauses and Flip-enlarges the card 446×368 → 669×446 with title, description, View project; I16 hero greys out on scroll.
   - Introduction: M1/M2/M3/M4/M6.
   - Featured works (I6, like shortcut.com): sticky left text; active image full colour/sharp/scale 1, others grayscale(1) blur(4px) opacity .4 scale .96; text swaps (old fades grey and moves up, new rises in); View project pill follows cursor. Order Zenwoods, Pulse App, Pulse Website, SEO + AEO Checker.
   - Latest case studies (I5): pinned stacked cards, open routes with I13.
   - Capabilities (I7): hover brightens the line and moves the glass preview card.
   - Footer.
4. Test reduced motion (every animation a 0.2s fade, no loop, no parallax).
5. Commit: "feat(home): desktop homepage".
```

## Phase 3 — Homepage mobile 🟡

```text
Compare the homepage at 390×844 against Figma mobile Homepage 465:36723 and Menu 467:38798 (spec .figma/specs/mobile.md) and fix differences. Also check 360, 768 (tablet) and 1920.
- Hero: auto-scroll; tap pauses and enlarges; resumes after 4s or a swipe. Mobile slides exclude Lil Big Things and PixelWhisk.
- Case studies appear before Featured works on mobile (.home-order).
- Featured works become cards with text below; static View pill.
- Capabilities show descriptions inline. M4 parallax off below 768.
- Menu: full-screen black drop-down (yPercent -100 → 0, 0.6s).
Commit: "feat(home): mobile and tablet layout".
```

## Phase 4 — Featured work panels ✅

```text
src/components/FeaturedPanel and src/data/panels.ts exist. Verify against Figma: Zenwoods 446:21468, Pulse App 212:8286, Pulse Website 213:9760, SEO + AEO Checker 216:12985; panel states in 462:30388; mobile sheets 468:49260, 468:51976, 468:52633, 468:57310 (spec .figma/specs/panels.md).
- Overlay on the homepage synced to ?project=zenwoods|pulse-app|pulse-website|seo-aeo-checker; linkable; browser Back closes it.
- Desktop (I8/I9): grey scrim + right panel ~65% wide, top offset below the Book a call card, slides in from the right (xPercent 100 → 0, 0.8 expo.out; close 0.5 power3.in). Floating white "Close" pill at the panel's left edge. Sticky header "./ Project", "00N / 04" (M7 roll), Close; hairline appears after 8px scroll. Body scroll locked; Esc or scrim click closes and returns focus.
- Mobile: full-screen sheet slides up (0.7s); drag down > 120px closes.
- Zenwoods "Visit live site" → https://zenwood.in (flag for my confirmation: zenwood.in vs zenwoods.in).
Commit: "feat(panels): featured work panels".
```

## Phase 5 — Case studies + image zoom ✅

```text
Build /work/lil-big-things (Figma 187:19830, mobile 468:38823) and /work/pixelwhisk (187:25750, mobile 468:43224). All copy, layout and assets are in .figma/specs/cs-lil-big-things.md and cs-pixelwhisk.md; images are in assets-src/case-studies/* and already optimised.

1. src/data/caseStudies.ts — both studies as data (intro, facts, chips, chapters with number/title/subtitle/body/optional visual, credits with link, next case study).
2. src/pages/CaseStudyPage.tsx — dark theme (data-theme="dark" + data-surface):
   - Desktop: sticky sidebar (intro, facts, chips, chapter list). I10: active chapter follows scroll (0.3s), click scrolls to it (scrollTo 1s power3.inOut).
   - Story column 848px: hero image r24; chapters = M6 divider, number, Display L title (M1), Heading subtitle muted, body 640px (M2), optional visual panel #1c1c1c r24 inset 32px (M3).
   - Credits, then Next case study: divider, "Next case study", Display XXL title, Outline Arrow Pill "Read case study", 1324×560 r24 image (M4), TransitionLink (I13).
   - Footer variant "Open to new projects" / "Start a project".
   - Mobile: no sidebar, inline chapter dividers/numbers, facts above hero image, "Tap to zoom" captions.
3. src/components/ImageZoom (I11): Flip thumbnail → full-screen dark lightbox (0.6 power3.inOut); top bar title, − / 150% / + chips, Close; wheel and pinch zoom, drag to pan; hint "Scroll or pinch to zoom · drag to move · Esc to close"; Esc flips back and returns focus. Check against the image-zoom state in 462:30388.
4. useDocumentMeta title/description per study.
Compare both pages at 1440 and 390, fix differences. Commit: "feat(case-studies): case study pages and image zoom".
```

## Phase 6 — 404 ✅

```text
Build src/pages/NotFound.tsx from Figma 404 desktop (in 462:30388) and mobile 467:39203: background #0a0a0a; "404" Geist 500 280px / 0.92 / -14px; "This page doesn’t exist." Display L; "The link may be old or mistyped. Head back to the homepage to see my work." muted; Pill Button "Back to homepage" (TransitionLink). Mobile content bottom-aligned. Motion M1, M2, I13. Set <title> and noindex. Compare and commit: "feat: 404 page".
```

## Phase 7 — SEO, performance, accessibility ✅

```text
- Create public/favicon.svg, favicon-32.png, apple-touch-icon.png (from the "Kk." logo in assets-src/brand/logo-kk.svg) and Open Graph images 1200×630 in public/og/ (home, lil-big-things, pixelwhisk).
- Add public/robots.txt and public/sitemap.xml (/, /work/lil-big-things, /work/pixelwhisk). Domain is unknown: use SITE_URL from src/data/site.ts (placeholder krishnakumar-portfolio.vercel.app) and flag it.
- Per-route titles, meta descriptions, canonical and OG tags via useDocumentMeta.
- Run Lighthouse (desktop + mobile) on /, both case studies and 404; reach ≥ 90 in all four categories. Check keyboard-only navigation, focus ring visibility, Esc on every overlay, alt text, contrast.
- Update README (setup, `npm run images`, deploy to Vercel, replacing the résumé).
Commit: "chore: SEO, icons, performance and a11y fixes".
```

## Phase 8 — Final QA and handover ✅

```text
Do a final pass at 360, 390, 768, 1024, 1440, 1920 and with reduced motion. Make sure `npm run build` is clean and commits are small and clear on feat/portfolio-v2. Ask me before pushing or opening a PR.
Then give me the list of anything you couldn't match or that needs my input, including:
- zenwood.in vs zenwoods.in
- public/resume.pdf (currently the V1 résumé copied from the old repo — confirm or replace)
- the production domain for SITE_URL, canonical tags and sitemap
- Introduction image: named "grayscale" in Figma but shown in colour
- hero hover titles/descriptions written for slides that had none in Figma
- credit link URLs (lilbigthings.com, pixelwhisk.com) and whether the PixelWhisk hero should be a video
- Figma vs Motion-board conflicts and how each was resolved (e.g. inactive image blur 2px vs 4px, stack scale .95 vs .92, Book a call dot colour, Menu Bar position)
```
