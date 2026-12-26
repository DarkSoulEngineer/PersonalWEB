"use client";

import { useEffect, useState } from "react";
import PostCard from "@/components/articles/PostCard";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";
import type { PostListItem, Tag } from "@/lib/types";

const PAGE_SIZE = 6;
const CATEGORY_ORDER = ["RF / Hardware", "Web / API", "Reverse Engineering", "ICS / OT"];

export default function ArticlesView({ posts }: { posts: PostListItem[]; tags: Tag[] }) {
  const [activeCategory, setActiveCategory] = useState("");
  const [page, setPage] = useState(1);

  const categories = CATEGORY_ORDER.filter((category) => posts.some((post) => post.category === category));

  useEffect(() => {
    const available = CATEGORY_ORDER.filter((category) => posts.some((post) => post.category === category));
    const applyFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setPage(1);
      const category = params.get("category") ?? "";
      setActiveCategory(available.includes(category) ? category : "");
    };
    applyFromUrl();
    window.addEventListener("popstate", applyFromUrl);
    return () => window.removeEventListener("popstate", applyFromUrl);
  }, [posts]);

  const filtered = posts.filter((post) => !activeCategory || post.category === activeCategory);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visiblePosts = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function selectCategory(name: string) {
    const next = name === activeCategory ? "" : name;
    setPage(1);
    setActiveCategory(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("category", next);
    else url.searchParams.delete("category");
    url.searchParams.delete("tag");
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
      {categories.length > 0 && (
        <div className="chip-row" role="group" aria-label="Filter by category">
          <button type="button" onClick={() => selectCategory("")} className="chip" aria-pressed={activeCategory === ""}>
            All <span className="chip-count">{posts.length}</span>
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => selectCategory(category)}
              className="chip"
              aria-pressed={activeCategory === category}
            >
              {category} <span className="chip-count">{posts.filter((post) => post.category === category).length}</span>
            </button>
          ))}
        </div>
      )}

      <p className="results-count" role="status">
        {filtered.length} {filtered.length === 1 ? "article" : "articles"}
        {activeCategory ? ` in ${activeCategory}` : ""}
      </p>
      {visiblePosts.length === 0 ? (
        <div className="empty-state">
          <p>No articles match the selected category.</p>
        </div>
      ) : (
        <ul className="post-grid" key={`${activeCategory}:${currentPage}`}>
          {visiblePosts.map((post) => (
            <li key={post.id}>
              <PostCard post={post} headingLevel={2} />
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
