import fs from "node:fs";
import path from "node:path";

import type { PostCover, PostDetail, PostListItem, Tag } from "./types";

interface Frontmatter {
  title?: string;
  description?: string;
  author?: string;
  date?: string;
  updated?: string;
  category?: string;
  tags?: string;
  cover?: string;
  coverAlt?: string;
  coverPosition?: string;
  coverCredit?: string;
  coverSource?: string;
  coverLicense?: string;
  coverLicenseUrl?: string;
}

const COVER_FIELDS = ["cover", "coverAlt", "coverCredit", "coverSource", "coverLicense", "coverLicenseUrl"] as const;

// A cover photo is only published with its full attribution; a partial entry fails the build.
function parseCover(data: Frontmatter, slug: string): PostCover | null {
  const present = COVER_FIELDS.filter((field) => data[field]);
  if (present.length === 0) return null;
  if (present.length !== COVER_FIELDS.length) {
    const missing = COVER_FIELDS.filter((field) => !data[field]);
    throw new Error(`Post "${slug}" has an incomplete cover: missing ${missing.join(", ")}`);
  }
  for (const field of ["coverSource", "coverLicenseUrl"] as const) {
    if (!/^https:\/\//.test(data[field]!)) throw new Error(`Post "${slug}": ${field} must be an https URL`);
  }
  if (!data.cover!.startsWith("/images/")) throw new Error(`Post "${slug}": cover must be a local /images/ path`);
  return {
    src: data.cover!,
    alt: data.coverAlt!,
    position: data.coverPosition,
    credit: data.coverCredit!,
    sourceUrl: data.coverSource!,
    license: data.coverLicense!,
    licenseUrl: data.coverLicenseUrl!,
  };
}

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

function parseFrontmatter(raw: string): { data: Frontmatter; body: string } {
  const match = raw.match(FRONTMATTER_RE);
  if (!match) return { data: {}, body: raw.trim() };

  const data: Frontmatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const key = line.slice(0, separator).trim() as keyof Frontmatter;
    data[key] = line.slice(separator + 1).trim();
  }
  return { data, body: match[2].trim() };
}

function parseTags(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function makeExcerpt(body: string, maxLength = 200): string {
  const paragraph =
    body
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .find((block) => block && !/^(#{1,6}\s|```|>\s|\||!?\[)/.test(block)) ??
    "";

  const plain = paragraph
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/[*_~#>|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return plain.length > maxLength ? `${plain.slice(0, maxLength).trimEnd()}…` : plain;
}

const WORDS_PER_MINUTE = 200;

function readingMinutes(body: string): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

interface RawPost {
  slug: string;
  title: string;
  description?: string;
  author: string;
  date: string;
  updated: string | null;
  category: string | null;
  tags: string[];
  cover: PostCover | null;
  body: string;
}

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

// Static export needs at least one pre-rendered path, so an empty archive renders this placeholder.
export const EMPTY_POST_SLUG = "no-posts";

export function hasPosts(): boolean {
  return posts().length > 0;
}

function readPosts(): RawPost[] {
  if (!fs.existsSync(POSTS_DIR)) return [];

  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".md"))
    .sort();

  return files.map((file) => {
    const slug = file.replace(/\.md$/, "");
    const { data, body } = parseFrontmatter(
      fs.readFileSync(path.join(POSTS_DIR, file), "utf8"),
    );

    const updated = data.updated && data.updated !== data.date ? data.updated : null;

    return {
      slug,
      title: data.title ?? slug,
      description: data.description,
      author: data.author ?? "",
      date: data.date ?? "",
      updated,
      category: data.category?.trim() || null,
      tags: parseTags(data.tags),
      cover: parseCover(data, slug),
      body,
    };
  });
}

let cachedPosts: RawPost[] | null = null;

function posts(): RawPost[] {
  if (!cachedPosts) cachedPosts = readPosts();
  return cachedPosts;
}

export function getPostSlugs(): string[] {
  return posts().map((post) => post.slug);
}

export function getPostList(): PostListItem[] {
  return posts()
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)))
    .map((post) => ({
      id: post.slug,
      title: post.title,
      author: post.author,
      category: post.category,
      tags: post.tags,
      created_at: post.date || null,
      updated_at: post.updated,
      excerpt: makeExcerpt(post.body),
      reading_minutes: readingMinutes(post.body),
    }));
}

export function getPost(slug: string): PostDetail | null {
  const post = posts().find((candidate) => candidate.slug === slug);
  if (!post) return null;

  return {
    id: post.slug,
    title: post.title,
    content: post.body,
    description: post.description || makeExcerpt(post.body, 160),
    author: post.author,
    category: post.category,
    tags: post.tags,
    created_at: post.date || null,
    updated_at: post.updated,
    excerpt: makeExcerpt(post.body, 160),
    reading_minutes: readingMinutes(post.body),
    cover: post.cover,
  };
}

export function getTags(): Tag[] {
  if (!hasPosts()) return [];

  const counts = new Map<string, number>();
  for (const post of posts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, posts_count]) => ({ id: name, name, posts_count }));
}
