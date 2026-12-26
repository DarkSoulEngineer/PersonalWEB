import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const SRC = new URL("../src/", import.meta.url);
const DATA = new URL("../data/", import.meta.url);
const SUFFIXES = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

const inProject = (url) => url.startsWith(SRC.href) || url.startsWith(DATA.href);

function locate(base) {
  for (const suffix of SUFFIXES) {
    const candidate = new URL(base.href + suffix);
    if (
      /\.(?:tsx?|json)$/.test(candidate.pathname) &&
      inProject(candidate.href) &&
      existsSync(fileURLToPath(candidate))
    ) {
      return candidate.href;
    }
  }
  return null;
}

// Lets Node import the project's TS/TSX sources and the "@/" alias without a bundler.
registerHooks({
  resolve(specifier, context, nextResolve) {
    const isAlias = specifier.startsWith("@/");
    if (isAlias || (specifier.startsWith(".") && context.parentURL?.startsWith("file:"))) {
      const base = isAlias ? new URL(specifier.slice(2), SRC) : new URL(specifier, context.parentURL);
      const url = locate(base);
      if (url) return { url, format: url.endsWith(".json") ? "json" : "module", shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".json") && inProject(url)) {
      const source = readFileSync(fileURLToPath(url), "utf8");
      return { format: "module", source: `export default ${source};`, shortCircuit: true };
    }
    if (/\.tsx?$/.test(url) && inProject(url)) {
      const source = readFileSync(fileURLToPath(url), "utf8");
      const { outputText } = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
      });
      return { format: "module", source: outputText, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
