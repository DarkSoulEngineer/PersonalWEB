import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostCard from "@/components/articles/PostCard";
import CopyLinkButton from "@/components/ui/CopyLinkButton";
import { ArrowLeftIcon, GitHubIcon, LinkedInIcon, MailIcon } from "@/components/ui/icons";
import JsonLd from "@/components/ui/JsonLd";
import Markdown, { extractHeadings } from "@/components/ui/Markdown";
import MediaPanel from "@/components/ui/MediaPanel";
import PageHeader from "@/components/ui/PageHeader";
import { formatDate } from "@/lib/format";
import { EMPTY_POST_SLUG, getPost, getPostList, getPostSlugs, hasPosts } from "@/lib/posts";
import { getProfile } from "@/lib/profile";
import { pageMetadata } from "@/lib/seo";
import { SITE_NAME, absoluteUrl } from "@/lib/site";
import type { SignalVariant } from "@/components/ui/SignalArt";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/structured-data";

export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = getPostSlugs();
  if (slugs.length === 0) return [{ slug: EMPTY_POST_SLUG }];
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!hasPosts()) {
    return { title: "Nothing published yet", robots: { index: false, follow: true } };
  }
  const post = getPost(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: post.description,
    path: `/posts/${post.id}`,
    type: "article",
    publishedTime: post.created_at ?? undefined,
    modifiedTime: post.updated_at ?? undefined,
    tags: post.tags,
  });
}

const HERO_ART: SignalVariant[] = ["spectrum", "waveform", "lattice"];

function BackLink() {
  return (
    <Link href="/articles" className="link-arrow link-arrow--back">
      <ArrowLeftIcon />
      All articles
    </Link>
  );
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (!hasPosts()) {
    return (
      <div className="wrap page">
        <PageHeader eyebrow="articles" title="Nothing published yet">
          The archive is empty for now. New write-ups will appear here soon.
        </PageHeader>
        <BackLink />
      </div>
    );
  }

  const post = getPost(slug);
  if (!post) notFound();

  const profile = getProfile();
  const listing = getPostList();
  const more = listing.filter((item) => item.id !== post.id).slice(0, 3);
  const headings = extractHeadings(post.content);
  const url = absoluteUrl(`/posts/${post.id}`);
  const shareText = encodeURIComponent(post.title);
  const art = HERO_ART[Math.max(0, getPostSlugs().indexOf(post.id)) % HERO_ART.length];

  return (
    <article className="wrap page article">
      <JsonLd data={blogPostingSchema(post)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Articles", path: "/articles" },
          { name: post.title, path: `/posts/${post.id}` },
        ])}
      />
      <header className="article__header">
        <p className="mono-label article__meta">
          <span>article</span>
          {post.created_at ? (
            <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
          ) : null}
          <span>{post.reading_minutes} min read</span>
        </p>
        <h1 className="article__title">{post.title}</h1>
        <p className="article__desc">{post.description}</p>
        {post.tags.length > 0 && (
          <ul className="article__tags" aria-label="Tags">
            {post.tags.map((name) => (
              <li key={name}>
                <Link href={`/articles?tag=${encodeURIComponent(name)}`} className="chip chip-sm">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="article__byline">
          {post.author}
          {post.updated_at ? (
            <>
              {" "}&middot; Updated <time dateTime={post.updated_at}>{formatDate(post.updated_at)}</time>
            </>
          ) : null}
        </p>
      </header>

      {post.cover ? (
        <figure className="article__figure">
          <MediaPanel
            image={{ src: post.cover.src, alt: post.cover.alt, position: post.cover.position }}
            ratio="wide"
            eager
            tag={post.tags[0]?.toLowerCase()}
            className="article__media"
          />
          <figcaption className="article__credit">
            Photo: <a href={post.cover.sourceUrl} target="_blank" rel="noopener noreferrer">{post.cover.credit}</a>,{" "}
            <a href={post.cover.licenseUrl} target="_blank" rel="noopener noreferrer license">{post.cover.license}</a>
          </figcaption>
        </figure>
      ) : (
        <MediaPanel art={art} ratio="wide" tag={post.tags[0]?.toLowerCase()} className="article__media" />
      )}

      {headings.length > 1 && (
        <nav className="toc" aria-label="Contents">
          <p className="mono-label">contents</p>
          <ol>
            {headings.map((heading) => (
              <li key={heading.id}>
                <a href={`#${heading.id}`}>{heading.text}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="prose">
        <Markdown content={post.content} />
      </div>

      <div className="share">
        <p className="mono-label">share</p>
        <ul>
          <li>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="share-link"
            >
              <LinkedInIcon width={14} height={14} />
              LinkedIn
            </a>
          </li>
          <li>
            <a href={`mailto:?subject=${shareText}&body=${encodeURIComponent(url)}`} className="share-link">
              <MailIcon />
              Email
            </a>
          </li>
          <li>
            <CopyLinkButton url={url} />
          </li>
        </ul>
      </div>

      <aside className="author" aria-labelledby="author-label">
        <p id="author-label" className="mono-label">written by</p>
        <div className="author__card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.photo}
            alt={`Portrait of ${profile.name}`}
            width={96}
            height={96}
            loading="lazy"
            className="author__photo"
          />
          <div>
            <p className="author__name">{SITE_NAME}</p>
            <p className="author__bio">{profile.bio}</p>
            <ul className="author__links">
              <li>
                <a href={profile.links.github} target="_blank" rel="noopener noreferrer me" className="social-link" aria-label="GitHub">
                  <GitHubIcon width={16} height={16} />
                </a>
              </li>
              <li>
                <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer me" className="social-link" aria-label="LinkedIn">
                  <LinkedInIcon width={16} height={16} />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </aside>

      {more.length > 0 && (
        <section className="article__more" aria-labelledby="more-title">
          <h2 id="more-title" className="section-title">Read more</h2>
          <ul className="post-grid">
            {more.map((item) => (
              <li key={item.id}>
                <PostCard post={item} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="article__footer" aria-label="Article navigation">
        <BackLink />
        <Link href="/projects" className="link-arrow">Related project work</Link>
      </nav>
    </article>
  );
}