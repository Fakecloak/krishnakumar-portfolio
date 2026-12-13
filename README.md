# Krishnakumar K — Portfolio V2

Portfolio site for Krishnakumar K, web & product designer. Built from the "Personal" Figma file.

React + Vite + TypeScript, React Router, CSS Modules with CSS variables, GSAP (ScrollTrigger, SplitText, Flip, ScrollToPlugin), Geist and Inter. Static site, no CMS, hosted on Vercel.

## Routes

| Path | Page |
| --- | --- |
| `/` | Homepage. Featured-work panels open as overlays at `/?project=<slug>` |
| `/work/lil-big-things` | Lil Big Things case study |
| `/work/pixelwhisk` | PixelWhisk case study |
| anything else | 404 (not indexed) |

## Setup

Needs Node 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

The dev server runs at http://localhost:3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Type-check and build to `dist/`, including `robots.txt` and `sitemap.xml` |
| `npm run preview` | Serve the built `dist/` |
| `npm run lint` | Oxlint |
| `npm run typecheck` | TypeScript only |
| `npm run images` | Rebuild optimised images from `assets-src/` |

## Where things live

- `src/data/` holds all copy: `caseStudies.ts`, `panels.ts`, `projects.ts`, `slides.ts` and `site.ts` (email, social links, résumé path). Edit text here, not in components.
- `src/lib/reveals.ts` holds the scroll animations. Elements opt in with `data-m="1"`…`"6"` or `data-m="fade"`.
- `src/components/` holds shared pieces: header, menu, footer, panels, image zoom and page transitions.
- `src/sections/home/` holds the homepage sections.

## Images

Original Figma exports live in `assets-src/`. That folder is git-ignored, so keep your own copy. The site uses the optimised copies in `public/images/`, which are committed.

To add or replace an image:

1. Put the export in `assets-src/` at the same path as the key you want, for example `assets-src/case-studies/pixelwhisk/hero.png` → key `case-studies/pixelwhisk/hero`.
2. Run:

```bash
npm run images
```

This writes AVIF and WebP copies at 480, 960, 1440 and 2160 px wide, plus the original width, into `public/images/`. Sizes that already exist are skipped, so when you *replace* an image, delete its old `public/images/<key>-*.avif` and `.webp` files first. It also updates `src/data/images.json`, which `<Img>` reads for sizes and `srcset`. SVGs are copied unchanged.

## Share images and icons

- `public/og/*.png` are the 1200×630 share images.
- `public/favicon-32.png` and `public/apple-touch-icon.png` are the PNG icons.
- `public/favicon.svg` is written by hand.

To regenerate the share images and PNG icons, for example after changing a case-study title, edit the text in `scripts/social.html`, then:

1. Run `npm run dev`.
2. Open http://localhost:3000/scripts/social.html.
3. Press **Save all**. The dev server writes the files into `public/`. This only works in dev.

## Domain

The production address is set once, in `.env`:

```bash
VITE_SITE_URL=https://krishnakumar-portfolio.vercel.app
```

Canonical links, share tags, `robots.txt` and `sitemap.xml` all use it. **This is a placeholder.** Change it to the real domain before launch, then rebuild.

## Résumé

The footer's "Résumé (PDF)" link downloads `public/resume.pdf`. **The current file is the V1 résumé copied from the old site.** Replace it with an up-to-date PDF and keep the same name. To use a different name, change `RESUME_URL` in `src/data/site.ts`.

## Deploy to Vercel

1. Import the GitHub repo in Vercel. It detects Vite: the build command is `npm run build` and the output is `dist`.
2. Add the environment variable `VITE_SITE_URL` in Project → Settings → Environment Variables, or rely on `.env`.
3. Deploy.

`vercel.json` sends every path without a file extension to `index.html`, so client-side routes and the 404 page work. It also gives `/assets/` and `/images/` long cache headers.

When the real domain is connected, update `VITE_SITE_URL` and redeploy.
