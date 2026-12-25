import ProjectList from "@/components/ProjectList";
import { PROJECTS } from "@/content/projects";
import { projectRow } from "@/lib/media";
import { JsonLd, pageMeta } from "@/lib/meta";
import { projectsGraph, sitePage } from "@/lib/seo";

export const metadata = pageMeta(sitePage("/projects/"));

export default function Projects() {
  return (
    <>
      <h1 className="sr-only">Projects</h1>
      <JsonLd data={projectsGraph()} />
      <ProjectList projects={PROJECTS.map(projectRow)} />
    </>
  );
}
