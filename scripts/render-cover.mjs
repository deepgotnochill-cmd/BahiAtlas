import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

// Node strips .ts types natively. Compile only the shared JSX entry, in memory.
const entry = new URL("../components/cover.tsx", import.meta.url);
const hooks = registerHooks({
  load(url, context, next) {
    if (url !== entry.href) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(entry, "utf8"), {
      fileName: "cover.tsx",
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX }
    });
    return { format: "module", shortCircuit: true, source: outputText };
  }
});
const { Cover } = await import(entry.href);
hooks.deregister();

export const backdrop = '<img class="heritage" src="/media/battle.webp" alt="" aria-hidden="true">';
export const fonts = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&amp;family=Inter:wght@400;500;600;700&amp;family=Marcellus&amp;display=swap">';

export function landing(workspace, local = true) {
  return renderToStaticMarkup(createElement("div", {className: "neo static-cover"},
    createElement(Cover, {workspace, local})));
}
