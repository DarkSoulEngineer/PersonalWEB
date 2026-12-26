import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

await import("./ts-loader.mjs");

// next/link has no file extension in its package exports, so Node cannot resolve it here.
globalThis.__createElement = createElement;
const linkStub = "data:text/javascript,export default ({ children, ...props }) => globalThis.__createElement('a', props, children);";
registerHooks({
  resolve: (specifier, context, nextResolve) =>
    specifier === "next/link" ? { url: linkStub, format: "module", shortCircuit: true } : nextResolve(specifier, context),
});

const { default: HomePage } = await import("../src/app/page.tsx");
const { getCv } = await import("../src/lib/cv.ts");

const shown = () =>
  [...renderToStaticMarkup(HomePage()).matchAll(/<h3 class="work-card__title">.*?>([^<]+)<\/a>/g)].map((m) => m[1]);

test("home shows the featured projects in getProjects() order, not the CV selection", () => {
  assert.deepEqual(shown(), ["CC1101_DRIVER", "modbus", "XDR_C2", "RTSP_TO_HTTP"]);
});

test("the CV selection excludes XDR_C2 while home keeps it", () => {
  assert.ok(!getCv().featuredProjects.some((project) => project.name === "XDR_C2"));
  assert.ok(shown().includes("XDR_C2"));
});
