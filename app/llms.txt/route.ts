import { PROJECTS } from "@/content/projects";
import { SMALL_PROJECTS } from "@/content/small-projects";
import { TOOLS } from "@/content/tools";
import { MICROSITES } from "@/content/seo";
import { NAME, PROFILES, ROLE, SITE_NAME, SITE_URL, toolPath } from "@/lib/seo";
import { BY_KEY } from "@/lib/sections";

export const dynamic = "force-static";

/**
 * /llms.txt: a plain-text map of the site for AI tools (llmstxt.org), built from
 * the same content files as the pages, so it never drifts from them.
 */
export function GET() {
  const lines = [
    `# ${NAME} (${SITE_NAME})`,
    "",
    `> ${NAME} is a ${ROLE} based in Tel Aviv, a multidisciplinary designer working across brand identity, typography, editorial and book design, packaging, web, motion, interactive projects and creative tools. Currently a visual designer at Studio&more; B.Des. in Visual Communication from Wizo (University of Haifa).`,
    "",
    `- [About](${SITE_URL}/about/): ${BY_KEY.about.explainer}`,
    `- [LinkedIn](${PROFILES.linkedin})`,
    `- [Instagram](${PROFILES.instagram})`,
    "",
    "## Selected projects",
    "",
    ...PROJECTS.map(
      (p) =>
        `- [${p.title}](${SITE_URL}/projects/${p.slug}/): ${p.description} (${p.year}; ${p.disciplines.join(", ")}${p.note ? `; ${p.note}` : ""})`,
    ),
    "",
    "## Sites made for these projects",
    "",
    ...MICROSITES.map((m) => `- [${m.name}](${SITE_URL}${m.path}): ${m.description}`),
    "",
    "## Smaller projects",
    "",
    `- [Smaller projects](${SITE_URL}/smaller-projects/): ${BY_KEY.smaller.explainer}`,
    ...SMALL_PROJECTS.map((p) => `  - ${p.title}: ${p.description}`),
    "",
    "## Tools",
    "",
    `- [Tools](${SITE_URL}/tools/): ${BY_KEY.tools.explainer}`,
    ...TOOLS.map((t) => {
      const path = toolPath(t);
      return `  - [${t.title}](${path ? SITE_URL + path : t.actions[0].href}) (${t.kind}, ${t.platform}): ${t.description}`;
    }),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
