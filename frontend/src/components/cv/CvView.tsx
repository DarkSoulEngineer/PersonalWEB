import Link from "next/link";
import CvToolbar from "@/components/cv/CvToolbar";
import PrintButton from "@/components/cv/PrintButton";
import { ExternalIcon, GitHubIcon, LinkedInIcon, MailIcon, PinIcon } from "@/components/ui/icons";
import MediaPanel from "@/components/ui/MediaPanel";
import { formatMonth, formatPeriod } from "@/lib/cv-format";
import { parseSource } from "@/lib/cv-schema";
import { languageColor } from "@/lib/projects";
import { projectDetailPath } from "@/lib/project-routes";
import type { Cv, CvEntry } from "@/lib/types";

function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
}

function CvEntries({ entries, isHighlighted }: { entries: CvEntry[]; isHighlighted?: (id: string) => boolean }) {
  return (
    <ol className="cv-entries">
      {entries.map((entry) => {
        const period = formatPeriod(entry);
        return (
          <li key={entry.id} className={isHighlighted?.(entry.id) ? "cv-entry cv-entry--highlighted" : "cv-entry"}>
            <div className="cv-entry__head">
              <h3 className="cv-entry__title">
                {entry.role}
                <span className="cv-entry__org">
                  <span className="cv-sep">, </span>
                  {entry.organization}
                </span>
              </h3>
              {period ? <span className="cv-entry__date">{period}</span> : null}
            </div>
            <ul className="cv-points">
              {entry.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}

export default function CvView({ cv }: { cv: Cv }) {
  const { profile } = cv;
  const { education } = profile;

  const highlightedSources = cv.highlights.flatMap((item) => item.sources).map((source) => parseSource(source));
  const isHighlighted = (collection: string, id: string | number) =>
    highlightedSources.some((source) => source.collection === collection && source.id === String(id));

  return (
    <div className="wrap page cv">
      <article className="cv-sheet">
        <header className="cv-header">
          <div className="cv-header__text">
            <p className="mono-label cv-label">
              <span>resume</span>
              <PrintButton variant="link" />
            </p>
            <h1 className="cv-name">{profile.name}</h1>
            <p className="cv-title">{cv.title}</p>
            <ul className="cv-contact">
              <li>
                <MailIcon className="cv-icon" />
                <a href={`mailto:${cv.contact.email}`}>{cv.contact.email}</a>
              </li>
              <li>
                <GitHubIcon className="cv-icon" />
                <a href={profile.links.github} target="_blank" rel="noopener noreferrer me">
                  {displayUrl(profile.links.github)}
                </a>
              </li>
              <li>
                <LinkedInIcon className="cv-icon" />
                <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer me">
                  {displayUrl(profile.links.linkedin)}
                </a>
              </li>
              <li>
                <PinIcon className="cv-icon" />
                {profile.location}
              </li>
            </ul>
            <div className="btn-row cv-actions">
              <a href={`mailto:${cv.contact.email}`} className="btn btn-primary">
                <MailIcon />
                Contact
              </a>
              <PrintButton variant="button" />
            </div>
          </div>
          <MediaPanel
            image={{ src: cv.photo ?? profile.photo, alt: `Portrait of ${profile.name}` }}
            ratio="portrait"
            className="cv-portrait"
          />
        </header>

        <CvToolbar />

        <div className="cv-body">
          <section id="summary" className="cv-section" aria-labelledby="cv-summary">
            <h2 id="cv-summary" className="cv-heading">
              Profile
            </h2>
            <p className="cv-text cv-summary--full">{cv.summary}</p>
            <p className="cv-text cv-summary--print">{cv.summaryShort}</p>
          </section>

          <section id="highlights" className="cv-section" aria-labelledby="cv-highlights">
            <h2 id="cv-highlights" className="cv-heading">
              Highlights
            </h2>
            <ul className="cv-highlights">
              {cv.highlights.map((item) => (
                <li key={item.label}>
                  <p className="mono-label cv-highlights__label">{item.label}</p>
                  <p className="cv-highlights__text">{item.text}</p>
                </li>
              ))}
            </ul>
            <p className="cv-proof">
              Related: <Link href="/projects/cc1101-driver" className="text-link">CC1101 writeup</Link>
              {" · "}
              <Link href="/projects/modbus" className="text-link">Modbus writeup</Link>
              {" · "}
              <Link href="/articles" className="text-link">technical articles</Link>
            </p>
          </section>

          <section id="experience" className="cv-section" aria-labelledby="cv-experience">
            <h2 id="cv-experience" className="cv-heading">
              Professional experience
            </h2>
            <CvEntries entries={cv.experience} />
          </section>

          <section id="skills" className="cv-section" aria-labelledby="cv-skills">
            <h2 id="cv-skills" className="cv-heading">
              Technical skills
            </h2>
            <dl className="cv-skills">
              {cv.skillGroups.map((group) => (
                <div key={group.group} className="cv-skills__row">
                  <dt>{group.group}</dt>
                  <dd>
                    <ul className="cv-skills__list">
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="work" className="cv-section cv-section--projects" aria-labelledby="cv-work">
            <h2 id="cv-work" className="cv-heading">
              Selected projects
            </h2>
            <ul className="cv-entries">
              {cv.featuredProjects.map((project) => {
                const detail = projectDetailPath(project.id);
                return (
                  <li key={project.id} className="cv-entry cv-project">
                    <span className="cv-project__head">
                      <a href={project.url} target="_blank" rel="noopener noreferrer" className="cv-project__name">
                        {project.name}
                        <ExternalIcon className="inline-link-icon" />
                      </a>
                      <span className="cv-project__lang">
                        <span
                          className="lang-dot"
                          style={{ backgroundColor: languageColor(project.language) }}
                          aria-hidden
                        />
                        {project.language}
                      </span>
                    </span>
                    <span className="cv-project__desc">
                      {project.description}
                      {detail ? (
                        <>
                          {" "}
                          <Link href={detail} className="text-link">Writeup</Link>
                        </>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="cv-proof">
              Proof of work: <Link href="/projects" className="text-link">all projects</Link>
              {" · "}
              <Link href="/articles" className="text-link">technical articles</Link>
            </p>
          </section>

          <section id="education" className="cv-section" aria-labelledby="cv-education">
            <h2 id="cv-education" className="cv-heading">
              Education
            </h2>
            <div className="cv-entry">
              <div className="cv-entry__head">
                <h3 className="cv-entry__title">
                  {education.domain}
                  <span className="cv-entry__org">
                    <span className="cv-sep">, </span>
                    {education.school}
                  </span>
                </h3>
                <span className="cv-entry__date">{formatPeriod({ current: true })}</span>
              </div>
              <ul className="cv-points">
                {education.extracurriculars.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          {cv.interests.length > 0 ? (
            <section className="cv-section cv-section--screen" aria-labelledby="cv-interests">
              <h2 id="cv-interests" className="cv-heading">
                Interests
              </h2>
              <p className="cv-text">{cv.interests.join(", ")}.</p>
            </section>
          ) : null}

          <section id="community" className="cv-section" aria-labelledby="cv-community">
            <h2 id="cv-community" className="cv-heading">
              Community &amp; leadership
            </h2>
            <CvEntries entries={cv.community} isHighlighted={(id) => isHighlighted("community", id)} />
          </section>

          <section
            id="achievements"
            className="cv-section cv-section--compact"
            aria-labelledby="cv-achievements"
          >
            <h2 id="cv-achievements" className="cv-heading">
              Training & achievements
            </h2>
            <ol className="cv-entries">
              {cv.achievements.map((item) => (
                <li
                  key={item.id}
                  className={isHighlighted("achievements", item.id) ? "cv-entry cv-entry--highlighted" : "cv-entry"}
                >
                  <div className="cv-entry__head">
                    <h3 className="cv-entry__title cv-entry__title--plain">
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                          {item.title}
                          <ExternalIcon className="inline-link-icon" />
                        </a>
                      ) : (
                        item.title
                      )}
                    </h3>
                    <span className="cv-entry__meta">
                      {item.date ? (
                        <time className="cv-entry__date" dateTime={item.date}>
                          {formatMonth(item.date)}
                        </time>
                      ) : null}
                      <span className="cv-entry__kind">{item.category}</span>
                    </span>
                  </div>
                  <p className="cv-entry__text">{item.description}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </article>
      <div className="cv-anchor-space" aria-hidden="true" />
    </div>
  );
}
