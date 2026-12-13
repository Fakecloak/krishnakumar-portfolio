# Portfolio V2 — handover notes

State at handover: all 8 phases are done on `feat/portfolio-v2` (20 commits ahead of `origin/main`, not pushed). `npm run build` is clean.

## Final QA

- **Widths:** 360, 390, 768, 1024, 1440 and 1920, on `/`, both case studies and the 404. No horizontal scroll and no broken images at any width. The one element that extends past the edge is the cropped design-system image in Lil Big Things chapter 06, which is clipped inside its panel on purpose.
- **Reduced motion:** text isn't split, nothing moves, and every element ends fully visible. The image zoom and project panels open and close with a quick fade.
- **Keyboard:** every control shows the focus ring. Footer links are reachable by Tab. The menu, project panels and image zoom close on Esc and return focus.
- **Lighthouse (production build):**
  - Desktop: 99 performance, 96–100 accessibility, 100 best practices, 100 SEO.
  - Mobile: 82–86 performance, below the 90 target (see "Known gaps").
  - The 404 scores 66 on SEO because it tells search engines not to index it, which is intended.
- **Not tested on real devices:** swiping, pinch-zoom and drag-to-close were tested with a mouse and simulated touches in a desktop browser only.

## Needs your input before launch

1. ~~**Zenwoods live-site link.**~~ Confirmed: `https://zenwoods.in` (Figma had `zenwood.in`).
2. **Résumé.** `public/resume.pdf` is the V1 résumé copied from the old repo. Confirm it's current or replace it, keeping the same file name.
3. **Production domain.** Set `VITE_SITE_URL` in `.env`. It's currently the placeholder `https://krishnakumar-portfolio.vercel.app`. Canonical links, share tags, `robots.txt` and `sitemap.xml` all follow it.
4. **Credit links.**
   - Lil Big Things → `https://www.lilbigthings.com/`.
   - PixelWhisk → `https://pixelwhisk.com/`.
   - Figma gives no URL for PixelWhisk, and the Lil Big Things label could only be read on the mobile frame. Confirm both.
5. **PixelWhisk hero.** Figma has only a still of a YouTube player, so the page shows that still. If it should be a playable video, send the link.
6. **Job title.**
   - Desktop frame: "Creative/Product Designer".
   - Mobile frame: "Creative Designer, Product".
   - The desktop wording is used on both. Tell me which is right.

## Decisions I made where the file was unclear

- **Introduction image.** The layer and export are named "grayscale", but Figma shows the photo in colour. It's shown in colour.
- **Hero hover titles and descriptions.** Only Zenwoods had them in the desktop file. The others use the captions from the mobile frames: Lil Big Things, Pulse App and Pulse Website. Review them in `src/data/slides.ts`.
- **View project pill on the mobile hero.** Figma doesn't show one on mobile hero cards. It's kept on the card in view, because otherwise there's no way to open a project from the mobile hero.
- **Mobile project-sheet grab handle.** Figma has it at the left edge. It's centred.
- **Next case study spacing.** The PixelWhisk frame has an extra 48px before "Next case study" that the Lil Big Things frame doesn't. Both pages use the Lil Big Things spacing.
- **Case-study footer on mobile.** The mobile frame says "Available for work"; the desktop frame says "Open to new projects" / "Start a project". Case studies use the desktop wording at every width.

## Figma vs Motion-board conflicts

| Item | Figma frame or component | Motion board or component note | Used |
| --- | --- | --- | --- |
| Inactive Featured-works images | blur 2px, scale 1 (active 1.05) | blur 4px, scale 0.96, opacity 0.4 (active 1) | Motion board: blur 4px / 0.96 / 0.4. The two are visually equivalent (0.952 ratio). |
| Case-study card stack | card behind rests at scale 0.95 | card underneath scales to 0.92 and dims to 60% | Both: 0.95 at rest, 0.92 and 60% while the next card slides over it. |
| Book a call live dot | green #00FF08 in every frame | note calls it "the red dot" | Green, as drawn. Red stays for focus rings only. |
| Book a call card position | 58px from the right, 52px from the top in every desktop frame | note says "16px from the edges" | The frames' 58/52. Below 1100px it switches to the compact pill from the mobile design. |
| Menu Bar | closed bar at the top centre of every frame, with "Menu" and an icon only | description mentions a white "current page" pill | Top centre, no page pill, as drawn. |
| Footer button | reads "Book a 15-min call" | description calls the résumé "the one solid action" | "Book a 15-min call", as drawn. |

## Review changes (after handover)

Owner feedback, 13 items, all in. Where they depart from the file:

- **Loader:** first visit to the homepage only. The Kk. mark with a bar that fills as the page's images load. All intro motion waits behind it, because the GSAP global timeline is paused. It gives up after 8s on a slow connection. Other pages keep the plain black fade.
- **Hero:** the description is gone. The title shows only on hover, and the other cards drop to 50%. On touch there's no title: the card in view is full strength, the others 50%, and only the View project pill shows. The strip is pushed down and clipped so the cards end in a straight edge. The heading fades up instead of building word by word. PixelWhisk's slide uses the laptop scene from its case-study card.
- **Book a call:** at the very top it stays under the clock strip (y52). Once you scroll it moves up level with the Menu Bar (y22). Hover lifts the surface 8% and nudges the arrow.
- **Menu:** the links fade out before the panel shrinks (they used to hang in an empty panel). The entry for the section in view is marked "/ …" and the others are muted.
- **Featured works:** 120px from the heading to the first project. The pinned text is the height of one image and centred, so it starts level with the first project and lets go level with the last.
- **Capabilities:** rows fade up instead of the word build.
- **Project panel:** the floating Close pill at the left edge is gone. Close stays in the panel header.
- **Mobile order:** Featured works comes before Latest case studies at every size, as on desktop. The mobile frame had them swapped.
- **Touch pills:** below 1024px, and on any touch screen, the project and case-study images carry their own pill and the cursor pill is off. On mobile, "Read case study" is a pill.
- **Round 2:**
  - The hero cards run to the bottom edge, with no band under them.
  - The cards are larger on tablet (about 56% of the width) and on mobile (full width inside the margins).
  - Every word-build heading reveal (M1) is now a line slide-up mask: each line rises from behind its mask in one piece, with no word or letter stagger.
  - The project panel rises from the bottom on desktop.
- **Interaction audit:**
  - The hero cards can be reached by keyboard. Each "View project" stays focusable, and a focused card slides into view and enlarges.
  - On tablet and mobile the hero fits its content, so there's no empty band above the cards.
  - The project panel ends with a "Next project" row that cycles through all four. Switching projects doesn't replay the slide-up, and one Back press still closes the panel.
  - "Contact" in the menu is muted like the other entries.
  - The section is called "Featured works" everywhere: menu, footer and mobile heading. The file had "Best works" and "Selected works" too.
  - The footer lists sections in page order and says "Front-end development" to match Capabilities.
  - "Work" in the case-study breadcrumb links back to the case studies.
- **Behaviour fixes:**
  - **GSAP 3.15 gotcha:** `killTweensOf()` and `overwrite` don't stop a staggered tween. Any animation that can be interrupted (hero hover title, Featured works text swap, menu links) now keeps a reference to its tween and kills that.
  - **Mobile hero auto-advance:** each move switches scroll-snap off, scrolls with GSAP to a target worked out for the final layout, then turns snapping back on. Programmatic smooth scrolling in a mandatory-snap strip is snapped back on iOS Safari. Auto-advance is still off under Reduce Motion, and the strip can still be swiped.
  - **Menu close:** the closed bar's radius is 28px instead of 999px, and the morph animates it. Before, the panel became a large oval for its first frame of closing.
- **PixelWhisk:** the first visual is the YouTube video (youtube-nocookie embed, standard controls). The still stays as the share image.

## Known gaps

- **Mobile performance (82–86).** The site is client-rendered, so a slow phone sees nothing until about 170 KB of compressed JavaScript loads (first paint 2.4 s). On the homepage, the designed intro also holds the hero text back about 1.5 s. Pre-rendering each page to HTML at build time would fix most of this; it's a larger change.
- **Case-study accessibility at 96.** Paragraph lines start dimmed and brighten as you scroll (the Motion board's line focus). Lighthouse checks them before they're revealed and reports low contrast.
- **SEO + AEO Checker sheet on phones.** The "Made for" value is 6px too wide and wraps to two lines, so that sheet is 18px taller than Figma.
- **PixelWhisk mobile case study.** It's 27px taller than Figma. Three paragraphs wrap one line differently, and no single type setting fixes all three.
- **Mobile type sizes.** The mobile spec's sizes were estimates. Body text is really 15px and chapter subtitles 17px; these were measured against Figma's layer positions.
- **Homepage images on phones.** Some are about 140 KB larger than needed, because there's no image size between 480 and 960px wide. Adding a 720 step to `scripts/optimize-images.mjs` would fix it.
- **`assets-src/` is git-ignored.** The original exports aren't in the repo. Keep a copy, because `npm run images` needs them to rebuild.

## Tooling notes

- **Stale CSS in dev.** The Vite dev server sometimes misses CSS-module edits. Restart it if a style change doesn't show.
- **Share images.** `scripts/social.html` redraws the share images and icons in the browser. See the README.
- **Lint warnings.** `npm run lint` reports some advisory React warnings (fast-refresh exports, setState in effects). None affect the built site.
