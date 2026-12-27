# STATUS

Updated: 2026-12-22

## Current work
- Portfolio redesign following andrey-markin.com structure: sidebar shell, serif/sans type,
  warm paper light theme, lime dark accent. Whole site, uncommitted on top of HEAD.
- CV engine: cv.json validated by src/lib/cv-schema.ts at build; one summary source;
  Highlights block; Community & leadership section; print-hidden highlighted entries;
  one-page A4 PDF. Tests in scripts/cv.test.mjs + ts-loader.mjs. Node >= 22.15 (engines).
- Home hero (2026-12-26): H1 + buttons top-left (intro paragraph removed at the owner's request),
  one-line accent name (SITE_NAME, letter stagger) spanning the width, cutout portrait
  public/images/home_me.webp (864x1152, alpha) centred in front of the name, bleeding off the bottom;
  stacked layout below a 1000px container. Skills marquee (profile.skills) under the hero.

- Area card photos (2026-12-26): cybersecurity = public/images/laptop_me.webp (864x1152),
  RF & embedded = public/images/rfuzz.webp (1344x756).
- Home: hero with SignalRibbon (canvas wave), theme-aware; telecom card uses telecom-tower.jpg;
  contact block and CV header use public/images/me.webp (1080x928 cutout, alpha). Project cards (home, /projects, case studies)
  are text-only: the line illustrations were removed as too generic.
- Assets (2026-12-27): unused images removed from public/ and the root images/ folder.

## Last verified
- npm run lint: 0 | npx tsc --noEmit: 0 | npm test: 25/25 pass
- npm run build: 0, verify-seo passed; CV PDF: 1 page (cv-final-7.pdf)
- Static server on http://localhost:3000 serving frontend/out

## Decisions
- XDR_C2 excluded from CV only.
- Home project order = HEAD (getProjects priority [1,2,6] filtered by featured, first 4).
- Home intro section heading: "Three areas I work in".

## Open items
- Nothing committed yet.
- README screenshots are old.
- Possible future: start dates in cv.json.
- Article header photos: content/posts frontmatter cover* fields (CC BY 2.0, Flickr; credit
  shown under the photo). Partial cover attribution fails the build; scripts/post-covers.test.mjs.
