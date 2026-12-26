"use client";

import { useEffect, useRef, useState } from "react";
import { LinkIcon } from "./icons";

type Status = "idle" | "copied" | "failed";

const LABELS: Record<Status, string> = {
  idle: "Copy link",
  copied: "Link copied",
  failed: "Copy not allowed",
};

export default function CopyLinkButton({ url }: { url: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    let next: Status = "copied";
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      next = "failed";
    }
    setStatus(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <button type="button" className="share-link" onClick={copy}>
      <LinkIcon />
      <span aria-live="polite">{LABELS[status]}</span>
    </button>
  );
}
