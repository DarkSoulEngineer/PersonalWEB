# CV revision changelog

Editable source: `frontend/data/cv.json` (validated by `frontend/src/lib/cv-schema.ts`, rendered by
`frontend/src/components/cv/CvView.tsx`, print layout in `frontend/src/app/globals.css`).
PDF: `deliverables/Milchis_Catalin-Marian_CV.pdf`.

## Content

- **Profile** rewritten around professional practice (penetration testing, telecom R&D, RF/embedded)
  instead of student status. University is now one supporting closing line.
- **Title** now names the three practice areas: Penetration Tester · Telecom R&D · RF & Embedded Systems.
- **Experience**: every employer, role and date preserved. Bullets rewritten around concrete work:
  web/API testing with scoping, reporting and remediation; vulnerability research and validation;
  AI-assisted workflow research; OpenScape 4000 tooling; Hyper-V, Linux and C components. The
  Schaeffler role stays as one concise line.
- **Projects** reordered so the printed selection is CC1101_DRIVER, modbus and the 2.4 GHz antenna.
  RTSP_TO_HTTP moved to fourth, outside the printed three. Descriptions come from existing project data.
- **Skills** regrouped into Application security, Security tools, RF & embedded systems, Programming
  languages, Telecom & networking, Systems & infrastructure, Languages. No skill added without evidence
  already present in the CV, project data or training.
- **Highlights** kept all three (healthcare assessment, RF/embedded work, InfoTRON mentoring), reordered
  and tightened to reduce repetition with the sections below.
- **Community**: DefCamp now explicitly mentions Track 3 stage support; Brasov Cybersecurity Community
  membership retained.
- **Training & achievements**: categories corrected to Training, Competition, Conference and Programme,
  and shown beside each date so certifications are not confused with training, CTFs or events. The
  source contains no certifications.

## Layout

- One A4 page, white background, black text, Helvetica/Arial, no photo, icons, sidebar, bars or charts.
- Skills label column widened from 36 mm to 42 mm to stop category names wrapping.
- Body line height raised from 1.18 to 1.2; still one page with 17 px of slack at A4.
- Achievement date and type grouped on the right; headings renamed Professional experience,
  Technical skills and Selected projects.
- Removed the redundant header lead on the CV page (it repeated the profile and led with student status).

## Accuracy notes

- Employers, roles, dates, projects and achievements are preserved. No metrics, technologies or
  responsibilities were invented.
- **Missing start dates**: Arvato and Mitel have no start date in the source (they had none before this
  revision either), so they print as "Present". Add `"start": "YYYY-MM"` in `cv.json` to show a range.
- **TODO(RFuzz)**: not added. It is not in `frontend/data/projects.json`, it is not a public repository,
  and the current CC1101_DRIVER repository no longer contains the RFuzz demos. Its implemented features
  could not be verified from source or documentation. Provide the repository URL and a factual one-line
  description to add it as the first selected project.
- **DefCamp**: only Track 3 stage support is recorded. Specific tasks can be added once known.

## Verification

- `npm test`: 25/25 passed.
- `npm run lint`: clean.
- `npx tsc --noEmit`: clean.
- PDF exported with headless Chromium: 1 page, A4, selectable text.
