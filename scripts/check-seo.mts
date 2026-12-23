/**
 * `npm run check:seo`, after a build. Reads the finished pages in out/ the way a
 * crawler without JavaScript would, and fails if something a search engine or a
 * shared link relies on is missing, doubled or points nowhere.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { SITE_URL, indexablePages, sitePage } from "../lib/seo.ts";

const OUT = join(import.meta.dirname, "../out");
const problems: string[] = [];
const fail = (path: string, what: string) => problems.push(`${path}  ${what}`);

const unescape = (s: string) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** the file behind an address on this site, as Pages would find it */
function fileFor(path: string) {
  const file = join(OUT, decodeURIComponent(path.split(/[?#]/)[0]));
  if (!existsSync(file)) return null;
  if (!statSync(file).isDirectory()) return file;
  return existsSync(join(file, "index.html")) ? join(file, "index.html") : null;
}
const local = (href: string) => (href.startsWith(SITE_URL) ? href.slice(SITE_URL.length) || "/" : href);

const linked = new Set<string>();
const seen = { title: new Map<string, string>(), description: new Map<string, string>() };

for (const { page } of indexablePages()) {
  const { path } = page;
  const file = fileFor(path);
  if (!file) {
    fail(path, "isn't in out/");
    continue;
  }
  const html = readFileSync(file, "utf8");
  const head = html.slice(0, html.indexOf("</head>"));
  const all = (re: RegExp, s = head) => [...s.matchAll(re)].map((m) => unescape(m[1]));
  const one = (what: string, re: RegExp, expected?: string) => {
    const found = all(re);
    if (found.length !== 1) fail(path, `has ${found.length} ${what}`);
    else if (expected !== undefined && found[0] !== expected) fail(path, `${what} is "${found[0]}"`);
    return found[0] ?? "";
  };

  one("title", /<title>([^<]*)<\/title>/g, page.title);
  one("description", /<meta name="description" content="([^"]*)"/g, page.description);
  one("canonical", /<link rel="canonical" href="([^"]*)"/g, SITE_URL + path);
  one("og:url", /<meta property="og:url" content="([^"]*)"/g, SITE_URL + path);
  one("og:title", /<meta property="og:title" content="([^"]*)"/g, page.title);
  one("og:image:alt", /<meta property="og:image:alt" content="([^"]*)"/g);
  one("twitter:card", /<meta name="twitter:card" content="([^"]*)"/g, "summary_large_image");
  if (/noindex/.test(one("robots", /<meta name="robots" content="([^"]*)"/g))) fail(path, "is noindex");

  for (const [what, value] of [["title", page.title], ["description", page.description]] as const) {
    const twin = seen[what].get(value);
    if (twin) fail(path, `shares its ${what} with ${twin}`);
    seen[what].set(value, path);
  }

  const card = fileFor(local(one("og:image", /<meta property="og:image" content="([^"]*)"/g)));
  if (!card) fail(path, "its card doesn't exist");
  else {
    const { width, height } = await sharp(card).metadata();
    if (width !== 1200 || height !== 630) fail(path, `its card is ${width} x ${height}`);
  }

  // scripts can hold html of their own
  const headings = html.replace(/<script\b.*?<\/script>/gs, "").match(/<h1[\s>]/g) ?? [];
  if (headings.length !== 1) fail(path, `has ${headings.length} h1`);
  for (const img of html.match(/<img\b[^>]*>/g) ?? []) if (!/\balt=/.test(img)) fail(path, `img without alt: ${img.slice(0, 90)}`);

  const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  if (data.length !== 1) fail(path, `has ${data.length} JSON-LD blocks`);
  for (const [, json] of data) {
    const graph = JSON.parse(json)["@graph"] as Record<string, unknown>[];
    const text = JSON.stringify(graph);
    // every id pointed at from this page is described on this page or is another page's own
    const defined = new Set<string>();
    const refs = new Set<string>();
    JSON.parse(text, (_, v) => {
      if (v && typeof v === "object" && typeof v["@id"] === "string") (Object.keys(v).length > 1 ? defined : refs).add(v["@id"]);
      return v;
    });
    for (const id of refs) if (!defined.has(id)) fail(path, `JSON-LD points at ${id}, which nothing describes`);
    for (const url of text.match(/https:\/\/akiwip\.work\/[^"#]*/g) ?? []) if (!fileFor(local(url))) fail(path, `JSON-LD: ${url} doesn't exist`);
  }

  for (const attr of all(/<(?:a\b[^>]*\bhref|iframe\b[^>]*\bsrc)="([^"]*)"/g, html)) {
    const href = local(attr);
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    linked.add(href.split(/[?#]/)[0].replace(/([^/])$/, (m) => (/\.\w+$/.test(href) ? m : `${m}/`)));
    if (!fileFor(href)) fail(path, `links to ${href}, which doesn't exist`);
  }
  for (const set of all(/\bsrcSet="([^"]*)"/gi, html)) {
    for (const src of set.split(", ")) if (!fileFor(src.split(" ")[0])) fail(path, `no file for ${src}`);
  }
}

for (const { page } of indexablePages()) if (!linked.has(page.path)) fail(page.path, "nothing on the site links to it");

const sitemap = readFileSync(join(OUT, "sitemap.xml"), "utf8");
const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
for (const { page } of indexablePages()) if (!listed.includes(SITE_URL + page.path)) fail(page.path, "isn't in the sitemap");
for (const [, url] of sitemap.matchAll(/<(?:loc|image:loc)>([^<]*)</g)) if (!fileFor(local(url))) fail("/sitemap.xml", `lists ${url}, which doesn't exist`);
if (listed.some((u) => u.includes("questionnaire"))) fail("/sitemap.xml", "lists the questionnaire");

for (const file of [`${sitePage("/questionnaire/").path}index.html`, ...readdirSync(OUT).filter((f) => /^(arrow-lab|logo-arrow-compare)/.test(f))]) {
  if (!/<meta name="robots" content="[^"]*noindex/.test(readFileSync(join(OUT, file), "utf8"))) fail(file, "should be noindex");
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`seo: ${listed.length} pages, nothing wrong`);
