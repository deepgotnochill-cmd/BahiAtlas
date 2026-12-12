import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const css = read("app/globals.css");

function luminance(token) {
  const hex = css.match(new RegExp("--" + token + ":\\s*#([0-9a-f]{6})", "i"))?.[1];
  assert.ok(hex, "Missing colour " + token);
  const channels = hex.match(/../g).map(pair => parseInt(pair, 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

test("body text, paper, buttons and both switch layers meet AA contrast", () => {
  for (const surface of ["surface-base", "surface-elevated", "surface-interactive"]) {
    for (const text of ["ink", "muted", "quiet", "marigold", "brass", "mint", "bad"]) {
      assert.ok((luminance(text) + .05) / (luminance(surface) + .05) >= 4.5, text + " on " + surface);
    }
  }
  assert.ok((luminance("ink") + .05) / (luminance("rust") + .05) >= 4.5);
});

test("both editions use only the four layout breakpoints", () => {
  const sheets = [css, ...["public/theme.css", "public/edition.css", "public/showcase/demo.css"].map(read)];
  const widths = sheets.join("\n").matchAll(/@media[^{]*?(?:min|max)-width:\s*(\d+)px/g);
  assert.deepEqual(new Set(Array.from(widths, m => Number(m[1]))), new Set([480,768,1024,1280]));
});
