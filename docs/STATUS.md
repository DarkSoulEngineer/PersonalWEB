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
  RF & embedded = public/images/rfuzz.webp (1344x756). me-coding-session.jpg and rf-antenna-lab.jpg
  are now unused (files kept).
- Home: hero with SignalRibbon (canvas wave), theme-aware; focus cards with the owner's photos
  in public/images (cybersecurity: me-coding-session.jpg, telecom: telecom-tower.jpg,
  RF: rf-antenna-lab.jpg); contact block uses me-park-portrait.jpg. Project cards (home, /projects, case studies)
  are text-only: the line illustrations were removed as too generic. Unused in public/images: me-cafe.jpg,
  me-rf-stand.jpg, rfuzz-device.jpg, u2-cut-me-cybersecurity-tight.webp (cutout alpha is
  clipped flat on the right and bottom, so it reads badly in the cutout frame).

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
