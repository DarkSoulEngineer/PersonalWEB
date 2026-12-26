import Link from "next/link";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { LinkedInIcon, MailIcon } from "@/components/ui/icons";
import { getCv } from "@/lib/cv";
import { PROJECT_CASE_STUDIES } from "@/lib/project-case-studies";
import { pageMetadata } from "@/lib/seo";
import { PERSON_ID, WEBSITE_ID, absoluteUrl } from "@/lib/site";
import { breadcrumbSchema } from "@/lib/structured-data";

const DESCRIPTION =
  "Cătălin Milchiș's security assessment approach: scoped technical analysis, authorized testing, vulnerability validation, reporting and optional retesting.";

const COVERAGE = [
  {
    title: "Applications and APIs",
    body: "Authentication, session and token handling, role boundaries, object-level authorization, input handling and business workflows, tested as an authenticated user and not only at the login page.",
  },
  {
    title: "Infrastructure and networks",
    body: "Externally exposed services and internal network segments, tested from the outside or from an agreed internal starting point, with attack paths documented end to end.",
  },
  {
    title: "Vulnerability assessment",
    body: "Exposed services, outdated components and misconfigurations across agreed hosts, with scanner results confirmed by hand before they reach the report.",
  },
];

// Pre-fills the enquiry so the first email already answers the scoping questions.
const ENQUIRY_BODY = [
  "Systems to assess (applications, APIs, hosts, networks):",
  "Environment (staging or production):",
  "Approximate size (pages, endpoints, user roles):",
  "Preferred dates:",
  "",
  "Please do not include credentials or sensitive data in this email.",
].join("\n");

const PHASES = [
  {
    title: "Scoping",
    detail: "Confirm the assets, user roles, environments, test window, exclusions and escalation contacts. Authority to test is recorded before work starts.",
    output: "Written scope and rules of engagement",
  },
  {
    title: "Mapping",
    detail: "Identify entry points, roles and trust boundaries first, then the workflows that carry business risk. The test plan stays inside the agreed scope.",
    output: "Coverage map and test plan",
  },
  {
    title: "Review",
    detail: "Manual review supported by tooling. Relevant security testing guidance informs the checklist; scanner output is treated as a lead, not a finding.",
    output: "Validated observations",
  },
  {
    title: "Validation",
    detail: "Reproduce each issue through the original path with the minimum evidence needed to explain it. After a fix, verify the weakness is no longer reachable through that same path. Stop and notify the agreed contact if availability or sensitive data is put at risk.",
    output: "Confirmed findings, reproduction steps and fix verification",
  },
  {
    title: "Reporting",
    detail: "Document the affected behavior, prerequisites, impact and remediation. Critical issues are raised during the assessment, not held for the final report.",
    output: "Prioritized report and technical handover",
  },
  {
    title: "Retesting",
    detail: "Where included, recheck the agreed fixes and document any residual limitations.",
    output: "Retest update",
  },
];

const DELIVERABLES = [
  {
    title: "Executive summary",
    body: "The main risks, their business context and the order in which to address them.",
  },
  {
    title: "Technical findings",
    body: "Affected assets, prerequisites, reproduction steps, redacted evidence and severity rationale.",
  },
  {
    title: "Remediation guidance",
    body: "Practical fixes and verification advice for the engineering team.",
  },
  {
    title: "Handover and retest",
    body: "A technical walkthrough and a retest update when retesting is in scope.",
  },
];

export const metadata = pageMetadata({
  title: "Security Assessment",
  description: DESCRIPTION,
  path: "/services",
});

function required<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`Services page: ${what} is missing from the source data`);
  return value;
}

export default function ServicesPage() {
  const { profile, contact, experience, achievements, skillGroups } = getCv();
  const emailHref = `mailto:${contact.email}?subject=${encodeURIComponent("Security assessment enquiry")}&body=${encodeURIComponent(ENQUIRY_BODY)}`;

  // Background facts come from cv.json and the case studies so this page cannot drift from the CV.
  const pentestRole = required(experience.find((item) => item.id === "arvato"), "Arvato experience");
  const seminars = required(achievements.find((item) => item.id === 12), "Google.org Cybersecurity Seminars achievement");
  const rtsp = required(PROJECT_CASE_STUDIES.find((study) => study.slug === "rtsp-to-http"), "RTSP case study");
  const tools = required(skillGroups.find((group) => group.group === "Security tools"), "security tools group");

  return (
    <>
      <JsonLd data={breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ])} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${absoluteUrl("/services")}#webpage`,
        url: absoluteUrl("/services"),
        name: "Security assessment",
        description: DESCRIPTION,
        author: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        inLanguage: "en",
      }} />

      <div className="wrap page">
        <PageHeader eyebrow="services" title="Security assessment">
          Penetration testing and vulnerability assessment, scoped to the systems that matter
          to you. Authorized testing with reproducible findings and remediation guidance.
        </PageHeader>

        <div className="btn-row">
          <a href={emailHref} className="btn btn-primary">
            <MailIcon />Request a scoping discussion
          </a>
          <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="btn">
            <LinkedInIcon />Connect on LinkedIn
          </a>
        </div>

        <div className="services-page">
          <section aria-labelledby="assessment-coverage" className="services-section">
            <h2 id="assessment-coverage" className="section-title">What I test</h2>
            <div className="services-cards">
              {COVERAGE.map((item) => (
                <div key={item.title} className="services-card">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
            <p className="services-note">
              Radio, embedded and industrial systems appear in my project work. They need a separate
              feasibility and safety review before they can be included in scope.
            </p>
          </section>

          <section aria-labelledby="assessment-background" className="services-section">
            <h2 id="assessment-background" className="section-title">Background</h2>
            <ul className="services-evidence">
              <li>
                <h3>{pentestRole.role}, {pentestRole.organization}</h3>
                <p>{pentestRole.points[0]}</p>
              </li>
              <li>
                <h3>Google.org Cybersecurity Seminars</h3>
                <p>
                  {seminars.description}{" "}
                  {seminars.url && (
                    <a href={seminars.url} target="_blank" rel="noopener noreferrer">About the programme</a>
                  )}
                </p>
              </li>
              <li>
                <h3>Published case study</h3>
                <p>
                  <Link href={`/projects/${rtsp.slug}`}>{rtsp.title}</Link>: from an open RTSP port and
                  default credentials to a live camera feed, with the fixes.
                </p>
              </li>
              <li>
                <h3>Tooling</h3>
                <p>{tools.items.slice(0, 8).join(", ")}, with every finding confirmed by hand.</p>
              </li>
            </ul>
          </section>

          <section aria-labelledby="assessment-process" className="services-section">
            <h2 id="assessment-process" className="section-title">Assessment process</h2>
            <ol className="services-process">
              {PHASES.map((phase, index) => (
                <li key={phase.title} className="services-process__item">
                  <span className="services-process__index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="services-process__body">
                    <h3>{phase.title}</h3>
                    <p>{phase.detail}</p>
                    <p className="services-process__output">
                      <span>output</span>
                      {phase.output}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="assessment-deliverables" className="services-section">
            <h2 id="assessment-deliverables" className="section-title">Deliverables</h2>
            <div className="services-deliverables">
              {DELIVERABLES.map((item) => (
                <div key={item.title} className="services-deliverable">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
            <p className="services-note">
              The assessment is time-bounded. Duration and effort are agreed during scoping and
              stated in the proposal. It is not a guarantee that a system has no vulnerabilities,
              a compliance certification or a substitute for ongoing security work.
            </p>
          </section>

          <section aria-labelledby="scope-authorization" className="services-section">
            <h2 id="scope-authorization" className="section-title">Scope and authorization</h2>
            <div className="services-panel">
              <div>
                <h3>Rules of engagement</h3>
                <ul>
                  <li>Written authorization from the system owner before any request is sent.</li>
                  <li>Agreed assets, test window, request limits and stop conditions.</li>
                  <li>A named contact for critical findings or unexpected service impact.</li>
                  <li>Defined evidence handling, report recipients and retention arrangements.</li>
                </ul>
              </div>
              <div>
                <h3>Excluded by default</h3>
                <ul>
                  <li>Denial-of-service testing and destructive changes.</li>
                  <li>Social engineering and physical access.</li>
                  <li>Access to unrelated customer data.</li>
                  <li>Anything outside the agreed scope.</li>
                </ul>
              </div>
            </div>
            <p className="services-note">
              Staging with representative test data is preferred. Any exception to the exclusions
              requires explicit written agreement.
            </p>
          </section>

          <section className="services-contact" aria-labelledby="assessment-contact">
            <div>
              <h2 id="assessment-contact">Start a scoping discussion</h2>
              <p>
                The email opens with four short questions: the systems, the environment, the
                approximate size and your preferred dates. Rough answers are enough to start. Do not
                include credentials or sensitive data in the initial email.
              </p>
              <p>
                Assessment work begins only after written authorization from the system owner.
                Timing and availability are confirmed once the scope is clear. This page describes
                my assessment approach and does not imply endorsement by my employers.
              </p>
              <p className="services-background">
                For background, see my <Link href="/cv">CV</Link> and <Link href="/projects">project work</Link>.
              </p>
            </div>
            <div className="services-contact__actions">
              <a href={emailHref} className="btn btn-primary">
                <MailIcon />Email me
              </a>
              <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="btn">
                <LinkedInIcon />LinkedIn
              </a>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
