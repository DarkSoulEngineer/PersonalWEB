import type { ReactNode } from "react";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { PostListItem } from "@/lib/types";

export default function PostCard({
  post,
  headingLevel = 3,
  tags,
}: {
  post: PostListItem;
  headingLevel?: 2 | 3;
  tags?: ReactNode;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="post-card reveal">
      <p className="mono-meta">
        {post.category ? <span>{post.category}</span> : null}
        {post.category ? <span aria-hidden>&middot;</span> : null}
        <time dateTime={post.created_at ?? undefined}>{formatDate(post.created_at)}</time>
        <span aria-hidden>&middot;</span>
        <span>{post.reading_minutes} min read</span>
      </p>
      <Heading className="post-card__title">
        <Link href={`/posts/${post.id}`} className="stretched-link">
          {post.title}
        </Link>
      </Heading>
      <p className="post-card__excerpt">{post.excerpt}</p>
      {tags}
    </article>
  );
}
