/**
 * Runs before `npm run dev` and `npm run build`. Makes, under public/media (not in git):
 *
 *   - webp copies of every picture the pages show, in a few widths, so a phone
 *     doesn't fetch a 2000px file for a 180px tile. The originals are untouched and
 *     still what the pages, search engines and anyone saving a picture point at
 *   - the 1200 x 630 card of every page (content/seo.ts)
 *   - manifest.json, which lib/media.ts reads
 *
 * Only what is new or changed is made again.
 */
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { PROJECTS } from "../content/projects.ts";
import { SITE_CARD } from "../content/seo.ts";
import { SMALL_PROJECTS } from "../content/small-projects.ts";
import { TOOLS } from "../content/tools.ts";
import { allCards, cardFile } from "../lib/seo.ts";

const PUBLIC = join(import.meta.dirname, "../public");
const WIDTHS = [480, 800, 1200, 1600];

const sources = new Set<string>(["/about/me.jpg"]);
/** the drawings in We Are Screwed: small on the page, so they get smaller copies, and stay as they are at full size */
const DRAWINGS = "/halach-illustrations";
const drawings = readdirSync(join(PUBLIC, DRAWINGS)).map((f) => `${DRAWINGS}/${f}`);
for (const p of PROJECTS) {
  sources.add(p.image);
  for (const m of [...p.study.intro, ...p.study.chapters.flatMap((c) => c.rows)].flat()) {
    if (m.kind === "image" && m.src) sources.add(m.src);
    if (m.kind === "video" && m.poster) sources.add(m.poster);
  }
}
for (const p of SMALL_PROJECTS) for (const i of p.images) sources.add(i.src);
for (const t of TOOLS) if (t.image) sources.add(t.image);

const fresh = (from: string, to: string) => existsSync(to) && statSync(to).mtimeMs >= statSync(from).mtimeMs;
const manifest: Record<string, [number, number, number[]]> = {};
let made = 0;

async function copies(src: string) {
  const from = join(PUBLIC, src);
  const { width, height } = await sharp(from).metadata();
  // its own size closes the list, so a big sharp screen gets every pixel there is
  const widths = [...WIDTHS.filter((w) => w < width * 0.9), width];
  manifest[src] = [width, height, widths];
  for (const w of widths) {
    const to = join(PUBLIC, "media", `${src.replace(/\.\w+$/, "")}-${w}.webp`);
    if (fresh(from, to)) continue;
    mkdirSync(dirname(to), { recursive: true });
    await sharp(from)
      .resize({ width: w })
      .keepIccProfile()
      // flat colour and line work arrive as png and stay exact; photographs don't need to
      .webp(src.endsWith(".png") ? { lossless: true } : { quality: 88, smartSubsample: true })
      .toFile(to);
    made++;
  }
}

async function drawing(src: string) {
  const from = join(PUBLIC, src);
  const { width, height } = await sharp(from).metadata();
  const widths = [0.35, 0.6].map((part) => Math.round(width * part));
  manifest[src] = [width, height, widths];
  for (const w of widths) {
    const to = join(PUBLIC, "media", src.replace(/\.\w+$/, `-${w}.webp`));
    if (fresh(from, to)) continue;
    mkdirSync(dirname(to), { recursive: true });
    await sharp(from).resize({ width: w }).webp({ quality: 88, smartSubsample: true }).toFile(to);
    made++;
  }
}

async function card(path: string, src: string, ground?: string) {
  const from = join(PUBLIC, src);
  const to = join(PUBLIC, cardFile(path));
  if (fresh(from, to) && fresh(join(import.meta.dirname, "../content/seo.ts"), to)) return;
  mkdirSync(dirname(to), { recursive: true });
  await sharp(from)
    .resize(1200, 630, ground ? { fit: "contain", background: ground } : { fit: "cover" })
    .flatten({ background: ground ?? "#DEDEDE" })
    .toColourspace("srgb")
    // WhatsApp drops a card much over 300KB
    .jpeg({ quality: 84, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toFile(to);
  made++;
}

const jobs = [
  ...[...sources].map((src) => () => copies(src)),
  ...drawings.map((src) => () => drawing(src)),
  ...[...allCards()].filter(([, c]) => c !== SITE_CARD).map(([path, c]) => () => card(path, c.src, c.ground)),
];
const started = Date.now();
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job();
  }),
);
mkdirSync(join(PUBLIC, "media"), { recursive: true });
writeFileSync(join(PUBLIC, "media/manifest.json"), JSON.stringify(manifest));
console.log(`media: ${sources.size + drawings.length} pictures, ${made} files made in ${((Date.now() - started) / 1000).toFixed(1)}s`);
