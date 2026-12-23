/**
 * Titles, descriptions, cards and structured data for every public page, built
 * from the content files. lib/meta.tsx puts them on the app's pages and
 * scripts/standalone.mts on the hand-written ones in /public, so the two can't
 * disagree about who made what.
 *
 * Plain TypeScript with relative imports: the build scripts run it in Node as is.
 */
import { ALT } from "../content/alt.ts";
import { PROJECTS, type Project } from "../content/projects.ts";
import { MICROSITES, PAGE_SEO, PROJECT_SEO, SITE_CARD, TOOL_SEO, type Card, type Microsite, type Seo } from "../content/seo.ts";
import { SMALL_PROJECTS, type SmallProject } from "../content/small-projects.ts";
import { TOOLS, type Tool } from "../content/tools.ts";

/* ---- who ---- */

export const SITE_URL = "https://akiwip.work";
export const SITE_NAME = "AKI_WIP";
export const NAME = "Aki Yamin";
export const ROLE = "Brand & Visual Designer";

/** profiles elsewhere; the About page links them and search engines read them as the same person */
export const PROFILES = {
  linkedin: "https://www.linkedin.com/in/aki-yamin-8a8333357/",
  instagram: "https://www.instagram.com/aki_wip/",
  spotify: "https://open.spotify.com/user/11186282724",
};

/* ---- pages ---- */

export interface Page {
  path: string;
  title: string;
  description: string;
  /** the 1200 x 630 picture of a shared link */
  image: { src: string; alt: string };
  lang: string;
}

export const absolute = (path: string) => (/^https?:/.test(path) ? path : `${SITE_URL}${path}`);

/** where scripts/media.mts writes a page's card: /projects/strena/ -> /media/cards/projects-strena.jpg */
export const cardFile = (path: string) => `/media/cards/${path.split("/").filter(Boolean).join("-")}.jpg`;

/** every card the script has to make, as [page path, picture] */
const cards = new Map<string, Card>();

function page(path: string, seo: Seo, lang = "en"): Page {
  const { card, title, description } = seo;
  if (card) cards.set(path, card);
  return {
    path,
    title,
    description,
    lang,
    image: card ? { src: cardFile(path), alt: card.alt } : SITE_CARD,
  };
}

/** a menu page, by its path */
export const sitePage = (path: keyof typeof PAGE_SEO): Page => page(path, PAGE_SEO[path]);

export const projectPath = (slug: string) => `/projects/${slug}/`;

/** a project with no entry in content/seo.ts describes itself, with its list picture as the card */
export function projectPage(project: Project): Page {
  const seo = PROJECT_SEO[project.slug];
  return page(projectPath(project.slug), {
    title: seo?.title ?? `${project.title} – ${project.disciplines.slice(0, 2).join(" & ")} | ${NAME}`,
    description: seo?.description ?? project.description,
    card: seo?.card ?? {
      src: project.image,
      alt: ALT[project.image] ?? project.title,
      ground: "#DEDEDE",
    },
  });
}

/** the page of a tool that runs on this site; null for one that lives elsewhere */
export function toolPath(tool: Tool): string | null {
  const own = tool.actions.find((a) => a.kind === "open" && a.href.startsWith("/"));
  return own ? own.href.replace(/index\.html$/, "") : null;
}

export function toolPage(tool: Tool): Page | null {
  const path = toolPath(tool);
  if (!path) return null;
  const seo = TOOL_SEO[tool.slug];
  return page(path, {
    title: seo?.title ?? `${tool.title} – ${tool.kind} | ${NAME}`,
    description: seo?.description ?? tool.description,
    card: seo?.card ?? (tool.image ? { src: tool.image, alt: ALT[tool.image] ?? tool.title, ground: "#DEDEDE" } : undefined),
  });
}

export const micrositePage = (site: Microsite): Page => page(site.path, site, site.lang);

/** the pages in /public, whose head is written by scripts/standalone.mts */
export const standalonePages = (): { page: Page; graph: object }[] => [
  ...TOOLS.flatMap((tool) => {
    const page = toolPage(tool);
    return page ? [{ page, graph: toolGraph(tool, page) }] : [];
  }),
  ...MICROSITES.map((site) => {
    const page = micrositePage(site);
    return { page, graph: micrositeGraph(site, page) };
  }),
];

/** every page search engines should have, each with the pictures it is worth finding for */
export function indexablePages(): { page: Page; images: string[] }[] {
  const { "/questionnaire/": _unlisted, ...listed } = PAGE_SEO;
  return [
    ...(Object.keys(listed) as (keyof typeof listed)[]).map((path) => ({
      page: sitePage(path),
      images: path === "/smaller-projects/" ? SMALL_PROJECTS.flatMap((p) => p.images.map((i) => i.src)) : [],
    })),
    ...PROJECTS.map((project) => ({ page: projectPage(project), images: projectImages(project).map((i) => i.src) })),
    ...TOOLS.flatMap((tool) => {
      const page = toolPage(tool);
      return page ? [{ page, images: tool.image ? [tool.image] : [] }] : [];
    }),
    ...MICROSITES.map((site) => ({ page: micrositePage(site), images: [] })),
  ];
}

/** the cards to draw, by page path */
export function allCards(): Map<string, Card> {
  indexablePages();
  return cards;
}

/* ---- pictures ---- */

/** a tile's description: its own, or "<project> — <label>" */
export const altFor = (project: Project, media: { label: string; src?: string | null }) =>
  (media.src && ALT[media.src]) || `${project.title} — ${media.label}`;

/** a case study's still pictures, in the order they appear */
export function projectImages(project: Project): { src: string; caption: string }[] {
  const { intro, chapters } = project.study;
  return [...intro, ...chapters.flatMap((c) => c.rows)]
    .flat()
    .flatMap((m) => (m.kind === "image" && m.src ? [{ src: m.src, caption: altFor(project, m) }] : []));
}

/** "Haifa Flowers, image 2 of 2" when there's nothing better */
export function smallAlt(project: SmallProject, i: number) {
  const { title, images } = project;
  return ALT[images[i].src] ?? (images.length > 1 ? `${title}, image ${i + 1} of ${images.length}` : title);
}

/* ---- structured data (schema.org) ---- */

type Node = Record<string, unknown>;

/** stable ids, so every page points at the same person, site and works */
const PERSON = { "@id": `${SITE_URL}/#person` };
const SITE = { "@id": `${SITE_URL}/#website` };
const workId = (slug: string) => ({ "@id": `${SITE_URL}${projectPath(slug)}#work` });
/** a hosted tool is identified by its own page, any other by its place on the Tools page */
const toolId = (tool: Tool) => ({ "@id": `${SITE_URL}${toolPath(tool) ?? "/tools/"}#${tool.slug}` });

const person: Node = {
  "@type": "Person",
  ...PERSON,
  name: NAME,
  alternateName: SITE_NAME,
  jobTitle: ROLE,
  description:
    "Multidisciplinary designer based in Tel Aviv, working across brand identity, typography, digital design, motion, interactive experiences and creative tools.",
  url: `${SITE_URL}/`,
  mainEntityOfPage: `${SITE_URL}/about/`,
  address: { "@type": "PostalAddress", addressLocality: "Tel Aviv", addressCountry: "IL" },
  worksFor: { "@type": "Organization", name: "Studio&more" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Wizo (University of Haifa)" },
  knowsAbout: [
    "Brand Identity",
    "Visual Identity",
    "Graphic Design",
    "Typography",
    "Web Design",
    "Motion Design",
    "Editorial Design",
    "Packaging Design",
    "Interactive Design",
    "Creative Coding",
    "Design Tools",
  ],
  sameAs: Object.values(PROFILES),
};

const website: Node = {
  "@type": "WebSite",
  ...SITE,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  alternateName: NAME,
  description: PAGE_SEO["/"].description,
  author: PERSON,
  creator: PERSON,
  publisher: PERSON,
  inLanguage: "en",
};

const image = (src: string, caption: string): Node => ({ "@type": "ImageObject", contentUrl: absolute(src), url: absolute(src), caption });

/** the trail after Home, as [name, path] */
function breadcrumbs(at: Page, trail: [string, string][]): Node {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absolute(at.path)}#breadcrumb`,
    itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absolute(path),
    })),
  };
}

const list = (items: Node[]): Node => ({
  "@type": "ItemList",
  numberOfItems: items.length,
  itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, item })),
});

/** one page's whole graph: the person, the site, the page and what it is about */
function graph(at: Page, type: string | string[], trail: [string, string][], about: Node, extra: Node[] = []) {
  const url = absolute(at.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      website,
      {
        "@type": type,
        "@id": `${url}#webpage`,
        url,
        name: at.title,
        description: at.description,
        inLanguage: at.lang,
        isPartOf: SITE,
        author: PERSON,
        primaryImageOfPage: { ...image(at.image.src, at.image.alt), width: 1200, height: 630 },
        ...(trail.length && { breadcrumb: { "@id": `${url}#breadcrumb` } }),
        ...about,
      },
      ...(trail.length ? [breadcrumbs(at, trail)] : []),
      ...extra,
    ],
  };
}

export const homeGraph = () => graph(sitePage("/"), "WebPage", [], { about: PERSON });
export const aboutGraph = () => graph(sitePage("/about/"), ["ProfilePage", "AboutPage"], [["About", "/about/"]], { mainEntity: PERSON });
export const contactGraph = () => graph(sitePage("/contact/"), "ContactPage", [["Contact", "/contact/"]], { about: PERSON });

/** what every mention of a project says; its own page adds the rest */
const projectNode = (project: Project): Node => ({
  "@type": "CreativeWork",
  ...workId(project.slug),
  url: absolute(projectPath(project.slug)),
  name: project.title,
  abstract: project.description,
  dateCreated: project.year,
  genre: project.disciplines,
  // student, personal and graduation work says so wherever it is quoted
  ...(project.note && { disambiguatingDescription: project.note }),
  image: absolute(project.image),
  creator: PERSON,
});

export const projectsGraph = () =>
  graph(sitePage("/projects/"), "CollectionPage", [["Projects", "/projects/"]], { mainEntity: list(PROJECTS.map(projectNode)) });

export function projectGraph(project: Project) {
  const at = projectPage(project);
  const { summary, chapters, credit, link } = project.study;
  const { otherNames: names, film } = PROJECT_SEO[project.slug] ?? {};
  const sites = MICROSITES.filter((m) => m.project === project.slug);
  return graph(at, "WebPage", [["Projects", "/projects/"], [project.title, at.path]], { mainEntity: workId(project.slug) }, [
    {
      ...projectNode(project),
      ...(names && { alternateName: names }),
      description: summary,
      text: chapters.length ? chapters.map((c) => `${c.label}: ${c.text}`).join("\n\n") : undefined,
      image: projectImages(project).map((i) => image(i.src, i.caption)),
      mainEntityOfPage: { "@id": `${absolute(at.path)}#webpage` },
      isPartOf: SITE,
      ...(credit && { contributor: { "@type": "Person", name: credit.name, url: credit.href } }),
      ...(link && /^https?:/.test(link.href) && { sameAs: link.href }),
      ...(film && {
        video: {
          "@type": "VideoObject",
          name: film.name,
          description: film.description,
          thumbnailUrl: absolute(film.still),
          uploadDate: film.uploaded,
          duration: film.duration,
          embedUrl: film.embed,
          url: film.page,
        },
      }),
      ...(sites.length && { hasPart: sites.map((m) => ({ "@id": `${absolute(m.path)}#site` })) }),
    },
    ...sites.map((site) => micrositeNode(site)),
  ]);
}

export function smallProjectsGraph() {
  const at = sitePage("/smaller-projects/");
  return graph(at, "CollectionPage", [["Smaller projects", at.path]], {
    mainEntity: list(
      SMALL_PROJECTS.map((p) => ({
        // something you use is a CreativeWork; something you look at, a VisualArtwork
        "@type": p.tags.includes("Interactive Web") ? "CreativeWork" : "VisualArtwork",
        "@id": `${absolute(at.path)}#${p.slug}`,
        name: p.title,
        description: p.description,
        ...(p.tags.includes("Interactive Web") ? { genre: p.tags } : { artform: p.tags }),
        image: p.images.map((i, k) => image(i.src, smallAlt(p, k))),
        creator: PERSON,
        ...(p.site && { url: p.site.href }),
      })),
    ),
  });
}

/** the years in content/tools.ts are still placeholders, so no dates here */
function toolNode(tool: Tool): Node {
  const path = toolPath(tool);
  const seo = TOOL_SEO[tool.slug];
  return {
    "@type": path ? "WebApplication" : "SoftwareApplication",
    ...toolId(tool),
    name: tool.title,
    description: tool.description,
    url: path ? absolute(path) : tool.actions[0].href,
    applicationCategory: seo?.category ?? "DesignApplication",
    operatingSystem: path ? "Any" : tool.platform.replace(" / ", ", "),
    ...(path && { browserRequirements: "Requires JavaScript" }),
    ...(tool.image && { image: absolute(tool.image) }),
    ...(seo?.features && { featureList: seo.features }),
    ...(seo?.free && { isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" } }),
    author: PERSON,
    creator: PERSON,
  };
}

export const toolsGraph = () =>
  graph(sitePage("/tools/"), "CollectionPage", [["Tools", "/tools/"]], { mainEntity: list(TOOLS.map(toolNode)) });

const toolGraph = (tool: Tool, at: Page) =>
  graph(at, "WebPage", [["Tools", "/tools/"], [tool.title, at.path]], { mainEntity: toolId(tool) }, [toolNode(tool)]);

const micrositeNode = (site: Microsite): Node => ({
  "@type": site.type,
  "@id": `${absolute(site.path)}#site`,
  name: site.name,
  description: site.description,
  url: absolute(site.path),
  inLanguage: site.lang,
  ...(site.type === "WebApplication" && {
    applicationCategory: "DesignApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
  }),
  creator: PERSON,
  isPartOf: workId(site.project),
});

function micrositeGraph(site: Microsite, at: Page) {
  const project = PROJECTS.find((p) => p.slug === site.project)!;
  return graph(
    at,
    "WebPage",
    [["Projects", "/projects/"], [project.title, projectPath(project.slug)], [site.name, at.path]],
    { mainEntity: { "@id": `${absolute(site.path)}#site` } },
    [micrositeNode(site), projectNode(project)],
  );
}
