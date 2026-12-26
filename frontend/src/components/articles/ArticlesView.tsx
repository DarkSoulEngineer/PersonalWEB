"use client";

import { useEffect, useState } from "react";
import PostCard from "@/components/articles/PostCard";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";
import type { PostListItem, Tag } from "@/lib/types";

const PAGE_SIZE = 6;

export default function ArticlesView({ posts, tags }: { posts: PostListItem[]; tags: Tag[] }) {
  const [activeTag, setActiveTag] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const applyFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setPage(1);
      const tag = params.get("tag") ?? "";
      setActiveTag(tags.some((item) => item.name === tag) ? tag : "");
    };
    applyFromUrl();
    window.addEventListener("popstate", applyFromUrl);
    return () => window.removeEventListener("popstate", applyFromUrl);
  }, [tags]);

  const filtered = posts.filter((post) => !activeTag || post.tags.includes(activeTag));
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visiblePosts = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function selectTag(name: string) {
    const next = name === activeTag ? "" : name;
    setPage(1);
    setActiveTag(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("tag", next);
    else url.searchParams.delete("tag");
    window.history.pushState(window.history.state, "", `${url.pathname}${url.search}`);
  }

  if (posts.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state__title">No articles published yet</p>
        <p>New write-ups will appear here soon.</p>
      </div>
    );
  }

  return (
    <>
      {tags.length > 0 && (
        <div className="chip-row" role="group" aria-label="Filter by tag">
          <button type="button" onClick={() => selectTag("")} className="chip" aria-pressed={activeTag === ""}>
            All <span className="chip-count">{posts.length}</span>
          </button>
          {tags.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTag(t.name)}
              className="chip"
              aria-pressed={activeTag === t.name}
            >
              {t.name} <span className="chip-count">{t.posts_count}</span>
            </button>
          ))}
        </div>
      )}

      <p className="results-count" role="status">
        {filtered.length} {filtered.length === 1 ? "article" : "articles"}
        {activeTag ? ` tagged ${activeTag}` : ""}
      </p>
      {visiblePosts.length === 0 ? (
        <div className="empty-state">
          <p>No articles match the selected tag.</p>
        </div>
      ) : (
        <ul className="post-grid" key={`${activeTag}:${currentPage}`}>
          {visiblePosts.map((post) => (
            <li key={post.id}>
              <PostCard
                post={post}
                headingLevel={2}
                tags={
                  post.tags.length > 0 ? (
                    <div className="chip-row chip-row--tight">
                      {post.tags.map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => selectTag(name)}
                          className="chip chip-sm"
                          aria-pressed={activeTag === name}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  ) : null
                }
              />
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="pager">
          <button
            type="button"
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous page"
            className="icon-btn"
          >
            <ArrowLeftIcon />
          </button>
          <span aria-live="polite" className="pager__status">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
            aria-label="Next page"
            className="icon-btn"
          >
            <ArrowRightIcon />
          </button>
        </nav>
      )}
    </>
  );
}
