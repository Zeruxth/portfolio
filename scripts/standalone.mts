/**
 * Runs after `npm run build`. The tools and project sites in /public are written
 * outside Next, some by other builds, so their titles, cards and structured data
 * are put in here, on the built copy in out/. The files in /public stay as they are.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NAME, SITE_NAME, SITE_URL, absolute, standalonePages, type Page } from "../lib/seo.ts";

const OUT = join(import.meta.dirname, "../out");

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const name = (n: string, content: string) => `<meta name="${n}" content="${esc(content)}">`;
const prop = (p: string, content: string) => `<meta property="${p}" content="${esc(content)}">`;

const head = ({ title, description, path, image, lang }: Page, graph: object) =>
  [
    `<title>${esc(title)}</title>`,
    name("description", description),
    name("author", NAME),
    `<link rel="author" href="${SITE_URL}/about/">`,
    name("robots", "index, follow, max-image-preview:large"),
    `<link rel="canonical" href="${absolute(path)}">`,
    prop("og:type", "website"),
    prop("og:site_name", SITE_NAME),
    prop("og:locale", lang === "he" ? "he_IL" : "en_US"),
    prop("og:title", title),
    prop("og:description", description),
    prop("og:url", absolute(path)),
    prop("og:image", absolute(image.src)),
    prop("og:image:width", "1200"),
    prop("og:image:height", "630"),
    prop("og:image:alt", image.alt),
    name("twitter:card", "summary_large_image"),
    name("twitter:title", title),
    name("twitter:description", description),
    name("twitter:image", absolute(image.src)),
    name("twitter:image:alt", image.alt),
    `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>`,
  ].join("\n");

/** what the page says about itself now, which the block above replaces */
const OWN =
  /[ \t]*<(?:title>[^<]*<\/title>|meta\s+(?:name="(?:description|author|robots|twitter:[^"]*)"|property="og:[^"]*")[^>]*>|link\s+rel="canonical"[^>]*>)\n?/g;

for (const { page, graph } of standalonePages()) {
  const file = join(OUT, page.path, "index.html");
  const html = readFileSync(file, "utf8");
  const end = html.indexOf("</head>");
  const viewport = /<meta name="viewport"[^>]*>\n?/;
  let top = html.slice(0, end).replace(OWN, "");
  if (end < 0 || !viewport.test(top)) throw new Error(`${page.path}: no <head> with a viewport meta to write into`);
  top = top.replace(viewport, (m) => `${m.trimEnd()}\n${head(page, graph)}\n`);
  let rest = html.slice(end);
  // a page drawn entirely by its script says what it is where scripts don't run
  if (!/<h1[\s>]/.test(rest)) {
    rest = rest.replace(
      /<body[^>]*>/,
      (m) =>
        `${m}\n<noscript><h1>${esc(page.title)}</h1><p>${esc(page.description)}</p><p><a href="${SITE_URL}/">${NAME}</a></p></noscript>`,
    );
  }
  // inbetween arrives already built, so its line goes in here: under the wordmark, on the opening screen only
  if (page.path === "/tools/inbetween/") {
    top += `<style>
.made-by { display: none; position: fixed; z-index: 2147483001; left: 20px; top: 46px; font: 11px/1.3 "Martian Mono", ui-monospace, monospace; color: #7d5a4f; text-decoration: none; }
.made-by:is(:hover, :focus-visible) { color: #2b1813; }
body:has(.intro) .made-by { display: block; }
</style>
`;
    rest = rest.replace("</body>", `<a class="made-by" href="${SITE_URL}/" target="_blank" rel="noopener">by ${SITE_NAME}</a>\n</body>`);
  }
  writeFileSync(file, top + rest);
}
console.log(`standalone: ${standalonePages().length} pages`);
