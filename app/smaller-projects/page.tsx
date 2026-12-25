import SmallGrid from "@/components/SmallGrid";
import { SMALL_PROJECTS } from "@/content/small-projects";
import { smallWithMedia } from "@/lib/media";
import { JsonLd, pageMeta } from "@/lib/meta";
import { sitePage, smallProjectsGraph } from "@/lib/seo";

export const metadata = pageMeta(sitePage("/smaller-projects/"));

export default function SmallerProjects() {
  return (
    <>
      <h1 className="sr-only">Smaller projects</h1>
      <JsonLd data={smallProjectsGraph()} />
      <SmallGrid projects={SMALL_PROJECTS.map(smallWithMedia)} />
    </>
  );
}
