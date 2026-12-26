/**
 * Hooks each picture up to the smaller copies scripts/media.mts makes of it.
 * Server only: the pages hand the result to their components, so none of this
 * (or the texts in content/alt.ts) is sent to the browser twice.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ALT } from "@/content/alt";
import type { Media, Picture, Project } from "@/content/projects";
import type { SmallProject } from "@/content/small-projects";
import type { Tool } from "@/content/tools";
import { altFor, smallAlt } from "./seo";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** by path under /public: width, height, and the widths there are copies of */
type Manifest = Record<string, [number, number, number[]]>;

function load(): Manifest {
  try {
    return JSON.parse(readFileSync(join(process.cwd(), "public/media/manifest.json"), "utf8"));
  } catch {
    return {};
  }
}
const manifest = load();

const copy = (src: string, width: number) => `${BASE}/media${src.replace(/\.\w+$/, "")}-${width}.webp`;

export function picture(src: string): Picture {
  const found = manifest[src];
  if (!found) return { src };
  const [w, h, widths] = found;
  return { src, w, h, srcSet: widths.map((width) => `${copy(src, width)} ${width}w`).join(", ") };
}

/** the We Are Screwed drawings, whose largest copy is the original itself */
const drawings = () =>
  Object.fromEntries(
    Object.keys(manifest)
      .filter((src) => src.startsWith("/halach-illustrations/"))
      .map((src) => {
        const found = picture(src);
        return [src, { ...found, srcSet: `${found.srcSet}, ${BASE}${src} ${found.w}w` }];
      }),
  );

/** a video's still can't choose between sizes, so it gets the full-size copy */
function poster(src: string) {
  const widths = manifest[src]?.[2];
  return widths ? copy(src, widths[widths.length - 1]).slice(BASE.length) : src;
}

export function withMedia(project: Project): Project {
  const fill = (m: Media): Media => {
    if (m.kind === "live") return m.piece === "halach-illustrations" ? { ...m, art: drawings() } : m;
    const alt = altFor(project, m);
    if (m.kind === "video") return { ...m, alt, poster: m.poster && poster(m.poster) };
    return { ...m, alt, ...(m.src && { picture: picture(m.src) }) };
  };
  const { study } = project;
  return {
    ...project,
    study: {
      ...study,
      intro: study.intro.map((row) => row.map(fill)),
      chapters: study.chapters.map((c) => ({ ...c, rows: c.rows.map((row) => row.map(fill)) })),
    },
  };
}

/** what a row of the Projects list needs, and nothing of the case study behind it */
export type ProjectRow = Omit<Project, "study" | "image"> & { cover: Picture; alt: string };

export const projectRow = ({ study: _study, image, ...rest }: Project): ProjectRow => ({
  ...rest,
  cover: picture(image),
  alt: ALT[image] ?? rest.title,
});

export const smallWithMedia = (project: SmallProject): SmallProject => ({
  ...project,
  images: project.images.map((image, i) => ({ ...image, srcSet: picture(image.src).srcSet, alt: smallAlt(project, i) })),
});

export const toolWithMedia = (tool: Tool): Tool => ({
  ...tool,
  ...(tool.image && { cover: { ...picture(tool.image), alt: ALT[tool.image] ?? tool.title } }),
});
