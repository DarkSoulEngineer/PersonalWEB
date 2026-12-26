import Link from "next/link";
import ArticlesView from "@/components/articles/ArticlesView";
import JsonLd from "@/components/ui/JsonLd";
import PageHeader from "@/components/ui/PageHeader";
import { getPostList, getTags, hasPosts } from "@/lib/posts";
import { pageMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { breadcrumbSchema, collectionPageSchema } from "@/lib/structured-data";

const TITLE = "Articles";
const DESCRIPTION =
  "Technical notes and case studies by Cătălin Milchiș on RF/hardware security, Web/API testing, reverse engineering, and ICS/OT protocols.";

export const metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/articles",
  noindex: !hasPosts(),
});

export default function ArticlesPage() {
  return (
    <>
      <JsonLd data={collectionPageSchema("/articles", `${TITLE} | ${SITE_NAME}`, DESCRIPTION)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: TITLE, path: "/articles" },
        ])}
      />
      <div className="wrap page">
        <PageHeader eyebrow="writing" title="Articles">
          Technical articles and insights on radio communications, embedded systems, and security,
          informed by hands-on research and practical experience.
        </PageHeader>
        <section className="start-here" aria-labelledby="start-here-title">
          <h2 className="mono-label" id="start-here-title">start here</h2>
          <p className="start-here__intro">
            New to radio, industrial networks or reverse engineering?
          </p>
          <ol className="start-here__list">
            <li>
              <Link href="/posts/what-is-software-defined-radio">What is software-defined radio?</Link>
              <span>Samples, I/Q, antennas and the limits of a cheap receiver.</span>
            </li>
            <li>
              <Link href="/posts/sub-ghz-radio-cc1101-basics">Sub-GHz radio for beginners</Link>
              <span>What a CC1101 does, why settings must match, and what packet mode hides.</span>
            </li>
            <li>
              <Link href="/posts/modbus-basics-local-lab">Modbus for beginners</Link>
              <span>The four data tables and a simulator lab you can run locally.</span>
            </li>
            <li>
              <Link href="/posts/reverse-engineering-ghidra-first-crackme">Reverse engineering for beginners</Link>
              <span>Strings, cross-references and the decompiler on a first crackme in Ghidra.</span>
            </li>
            <li>
              <Link href="/posts/ctf-beginners-ai-assisted-testing">CTFs for beginners</Link>
              <span>Formats, categories, how to start, and where AI assistants help or mislead.</span>
            </li>
          </ol>
        </section>

        <section className="case-template" aria-labelledby="case-template-title">
          <h2 className="mono-label" id="case-template-title">case study template</h2>
          <p className="case-template__intro">
            Deep-dive writeups follow a sanitized structure. Replace the placeholders when publishing a new case study.
          </p>
          <div className="case-template__grid">
            <div className="case-template__item">
              <p className="case-template__label">Problem</p>
              <p className="case-template__text">[System/context, scope, and the security question. No client names or sensitive identifiers.]</p>
            </div>
            <div className="case-template__item">
              <p className="case-template__label">Method</p>
              <p className="case-template__text">[Authorized approach, tools, and validation steps. Include constraints and what was intentionally out of scope.]</p>
            </div>
            <div className="case-template__item">
              <p className="case-template__label">Impact</p>
              <p className="case-template__text">[Risk, remediation, and verification result. Use sanitized evidence and measurable outcomes where possible.]</p>
            </div>
          </div>
        </section>

        <ArticlesView posts={getPostList()} tags={getTags()} />
      </div>
    </>
  );
}
