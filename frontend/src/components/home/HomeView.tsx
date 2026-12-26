import Link from "next/link";
import PostCard from "@/components/articles/PostCard";
import MediaPanel, { type MediaFrame, type MediaImage } from "@/components/ui/MediaPanel";
import ContactForm from "@/components/ui/ContactForm";
import SignalRibbon from "./SignalRibbon";
import SectionHeader from "@/components/ui/SectionHeader";
import { ArrowRightIcon, ArticleIcon, ExternalIcon, GitHubIcon, LinkedInIcon, MailIcon } from "@/components/ui/icons";
import { formatDateOnly } from "@/lib/format";
import { projectDetailPath } from "@/lib/project-routes";
import { HOME_HEADING, SITE_NAME } from "@/lib/site";
import type { Cv, PostListItem, Project } from "@/lib/types";

const AREAS: {
  tag: string;
  title: string;
  text: string;
  meta: string;
  href: string;
  frame: MediaFrame;
  image: MediaImage;
}[] = [
  {
    tag: "cybersecurity",
    title: "Cybersecurity & penetration testing",
    text: "Authorized penetration tests for internal and external clients, vulnerability assessment with remediation advice, and research into AI-assisted testing.",
    meta: "Arvato Systems Romania",
    href: "/services",
    frame: "soft",
    image: {
      src: "/images/me-coding-session.jpg",
      alt: "Cătălin Milchiș typing on a laptop at a numbered workstation during a hands-on session",
      width: 926,
      height: 1200,
      position: "50% 58%",
    },
  },
  {
    tag: "telecom r&d",
    title: "Telecom R&D",
    text: "Python and JavaScript tooling for the OpenScape 4000 platform, with Hyper-V, Linux and C components.",
    meta: "Mitel Networks Romania",
    href: "/cv#experience",
    frame: "soft",
    image: {
      src: "/images/telecom-tower.jpg",
      alt: "Telecommunications tower with microwave dishes and antennas at dusk",
      width: 922,
      height: 2000,
      position: "30% 28%",
    },
  },
  {
    tag: "rf & embedded",
    title: "RF & embedded security",
    text: "Sub-GHz radio, software-defined radio and Modbus: a CC1101 driver, a Modbus client and the articles that explain them.",
    meta: "Personal research",
    href: "/projects",
    frame: "soft",
    image: {
      src: "/images/rf-antenna-lab.jpg",
      alt: "Yagi antenna on a lab bench next to an RF generator and spectrum analyzer",
      width: 738,
      height: 1600,
      position: "50% 43%",
    },
  },
];

export default function HomeView({
  cv,
  posts,
  projects,
}: {
  cv: Cv;
  posts: PostListItem[];
  projects: Project[];
}) {
  const { profile, contact } = cv;
  const [headingStart, ...headingRest] = HOME_HEADING.split(" & ");
  const organizations = [
    ...new Set([
      ...cv.experience.map((job) => job.organization),
      ...profile.memberOf,
      profile.education.school,
    ]),
  ];

  return (
    <div className="home-page">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__bg" aria-hidden />
        <SignalRibbon />
        <div className="hero__inner wrap">
          <div className="hero__copy">
            <h1 id="hero-title" className="hero__title">
              <span className="hero__line">
                {headingStart} <span className="hero__amp">&amp;</span>
              </span>{" "}
              <span className="hero__line">{headingRest.join(" & ")}</span>
            </h1>
            <p className="hero__intro">
              I find the weak points in systems before attackers do. Software, networks, radios, embedded
              hardware, industrial protocols and telecom platforms: I take them apart to see what they trust.
            </p>
            <div className="btn-row">
              <Link href="/projects" className="btn btn-primary btn-lg">
                View projects
                <ArrowRightIcon />
              </Link>
              <Link href="/cv" className="btn btn-on-media btn-lg">
                <ArticleIcon />
                Read my CV
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap home-sections">
        <section aria-labelledby="areas-title">
          <SectionHeader id="areas-title" title="Three areas I work in">
            Offensive security day to day, telecom engineering at Mitel, and research into RF security and
            embedded systems alongside my telecommunications studies. <Link href="/cv" className="text-link">See my CV</Link>.
          </SectionHeader>
          <ul className="area-grid">
            {AREAS.map((area) => (
              <li key={area.title} className="reveal">
                <article className="area-card">
                  <MediaPanel image={area.image} ratio="wide" frame={area.frame} tag={area.tag} />
                  <h3 className="area-card__title">
                    <Link href={area.href} className="stretched-link">{area.title}</Link>
                  </h3>
                  <p className="area-card__text">{area.text}</p>
                  <p className="area-card__meta mono-meta">
                    <span>{area.meta}</span>
                    <span className="area-card__more">
                      Learn more <ArrowRightIcon width={12} height={12} />
                    </span>
                  </p>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="work-title">
          <SectionHeader id="work-title" title="Work that shipped">
            Open-source repositories from my GitHub. Where a written case study exists, the card opens it.{" "}
            <Link href="/projects" className="text-link">All projects</Link>.
          </SectionHeader>
          <ul className="work-grid">
            {projects.map((project) => {
              const detail = projectDetailPath(project.id);
              return (
                <li key={project.id} className="reveal">
                  <article className="work-card">
                    <p className="mono-meta">
                      <span>{project.language}</span>
                      <span aria-hidden>&middot;</span>
                      <span>{project.category}</span>
                    </p>
                    <h3 className="work-card__title">
                      {detail ? (
                        <Link href={detail} className="stretched-link">{project.name}</Link>
                      ) : (
                        <a href={project.url} target="_blank" rel="noopener noreferrer" className="stretched-link">
                          {project.name}
                        </a>
                      )}
                      {detail ? <ArrowRightIcon width={14} height={14} /> : <ExternalIcon width={14} height={14} />}
                    </h3>
                    <p className="work-card__text">{project.description}</p>
                    {project.github_updated_at ? (
                      <p className="mono-meta">Updated {formatDateOnly(project.github_updated_at)}</p>
                    ) : null}
                  </article>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="orgs" aria-labelledby="orgs-title">
          <h2 id="orgs-title" className="mono-label">worked &amp; studied with</h2>
          <ul>
            {organizations.map((name, index) => (
              <li key={name} className={`wordmark wordmark--${index % 4}`}>{name}</li>
            ))}
          </ul>
        </section>
      </div>

      {posts.length > 0 ? (
        <section className="band" aria-labelledby="posts-title">
          <div className="wrap">
            <SectionHeader id="posts-title" title="Latest articles">
              Plain-language explainers on radio, embedded systems and industrial protocols.{" "}
              <Link href="/articles" className="text-link">All articles</Link>.
            </SectionHeader>
            <ul className="post-grid">
              {posts.map((post) => (
                <li key={post.id}>
                  <PostCard post={post} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <div className="wrap home-sections">
        <section id="contact" className="contact" aria-labelledby="contact-title">
          <MediaPanel
            image={{
              src: "/images/me-park-portrait.jpg",
              alt: `${profile.name} wearing sunglasses at a table in a park`,
              width: 739,
              height: 1600,
              position: "50% 30%",
            }}
            ratio="portrait"
            caption={SITE_NAME}
            className="contact__photo"
          />
          <div className="contact__body">
            <h2 id="contact-title" className="contact__title">Got a question? Tell me about it.</h2>
            <p className="lead">
              Send a short note about the systems, the scope or the question. Do not include credentials or
              sensitive data in a first message.
            </p>
            <div className="contact__connect">
              <a href={`mailto:${contact.email}`} className="btn btn-primary">
                <MailIcon />
                Email me
              </a>
              <span className="contact__address">{contact.email}</span>
              <ul className="contact__socials" aria-label="Social links">
                <li>
                  <a href={profile.links.github} target="_blank" rel="noopener noreferrer me" className="icon-btn contact__social" aria-label="GitHub">
                    <GitHubIcon width={18} height={18} />
                  </a>
                </li>
                <li>
                  <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer me" className="icon-btn contact__social" aria-label="LinkedIn">
                    <LinkedInIcon width={18} height={18} />
                  </a>
                </li>
              </ul>
            </div>
            <ContactForm email={contact.email} />
          </div>
        </section>
      </div>
    </div>
  );
}
