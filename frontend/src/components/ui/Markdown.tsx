import type { ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";
}

// Pure and stateless between calls: the table of contents and the renderer each
// create one, feed it headings in document order, and get identical ids
// (slug, slug-2, slug-3, ...).
function createIdFactory(): (text: string) => string {
  const seen = new Map<string, number>();
  return (text) => {
    const base = slugify(text);
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  };
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object" && node !== null && "props" in node) {
    return textOf((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return "";
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeEntities(text: string): string {
  return text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (match, dec, hex, name) => {
    if (dec || hex) return String.fromCodePoint(dec ? Number(dec) : parseInt(hex, 16));
    return ENTITIES[name.toLowerCase()] ?? match;
  });
}

// Mirrors the heading elements rendered below: `#` and `##` both become <h2>.
export function extractHeadings(content: string): { id: string; text: string }[] {
  const nextId = createIdFactory();
  const headings: { id: string; text: string }[] = [];
  let fenced = false;
  for (const line of content.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      fenced = !fenced;
      continue;
    }
    const match = !fenced && line.match(/^#{1,2}\s+(.+?)\s*#*\s*$/);
    if (!match) continue;
    const text = decodeEntities(match[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*_]/g, ""));
    headings.push({ id: nextId(text), text });
  }
  return headings;
}
const components: Components = {
  a: ({ node, children, href = "", ...props }) => {
    void node;
    const external = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
        {external ? (
          <svg
            className="inline-link-icon"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            focusable="false"
            aria-hidden="true"
          >
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        ) : (
          <svg
            className="inline-link-icon"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            focusable="false"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        )}
      </a>
    );
  },
  pre: ({ node, children, ...props }) => {
    void node;
    return <pre {...props} tabIndex={0} role="region" aria-label="Code example">{children}</pre>;
  },
  code: ({ node, children, className, ...props }) => {
    void node;
    // The current articles contain Bash examples. Highlight on the server and
    // leave other languages untouched, without shipping a browser highlighter.
    const bash = className === "language-bash" && typeof children === "string";
    return (
      <code {...props} className={className}>
        {bash ? children.split(/("(?:\\.|[^"\\])*"|'[^']*'|(?:^|\s)#[^\n]*|(?<=\s)--?[\w-]+)/gm).map((part, index) => {
          const token = part.trimStart();
          const kind = /^["']/.test(token) ? "string" : token.startsWith("#") ? "comment" : /^--?[\w]/.test(token) ? "option" : null;
          return kind ? <span key={index} className={`syntax-${kind}`}>{part}</span> : part;
        }) : children}
      </code>
    );
  },
  // ReactMarkdown blanks unsafe protocols, so a missing or empty src means the
  // image was rejected. Render nothing rather than requesting the page itself.
  img: ({ src, alt = "" }) => {
    if (typeof src !== "string" || src.trim() === "") return null;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    );
  },
  table: ({ node, children, ...props }) => {
    void node;
    return (
      <div className="table-wrap">
        <table {...props}>{children}</table>
      </div>
    );
  },
};

export default function Markdown({ content }: { content: string }) {
  const nextId = createIdFactory();
  const heading: Components["h2"] = ({ node, children, ...props }) => {
    void node;
    return <h2 id={nextId(textOf(children))} {...props}>{children}</h2>;
  };
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ ...components, h1: heading, h2: heading }}>
      {content}
    </ReactMarkdown>
  );
}
