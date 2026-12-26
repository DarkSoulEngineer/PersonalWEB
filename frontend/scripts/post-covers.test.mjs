import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

await import("./ts-loader.mjs");

const { getPost, getPostSlugs } = await import("../src/lib/posts.ts");

test("every article has a local cover photo with full licence attribution", () => {
  const slugs = getPostSlugs();
  assert.ok(slugs.length > 0);
  for (const slug of slugs) {
    const { cover } = getPost(slug);
    assert.ok(cover, `${slug} has no cover`);
    assert.ok(existsSync(join("public", cover.src)), `${slug}: ${cover.src} is missing from public/`);
    assert.ok(cover.alt.length > 20, `${slug}: alt text is too short to describe the photo`);
    assert.match(cover.credit, /\S/);
    assert.match(cover.sourceUrl, /^https:\/\//);
    assert.match(cover.license, /^CC /);
    assert.match(cover.licenseUrl, /^https:\/\/creativecommons\.org\/licenses\//);
  }
});
