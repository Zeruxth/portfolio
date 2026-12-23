import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROJECTS } from "@/content/projects";
import CaseStudy from "@/components/CaseStudy";
import { withMedia } from "@/lib/media";
import { JsonLd, pageMeta } from "@/lib/meta";
import { projectGraph, projectPage } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return {};
  return pageMeta(projectPage(project), "article");
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i === -1) notFound();
  const project = PROJECTS[i];
  return (
    <>
      <JsonLd data={projectGraph(project)} />
      <CaseStudy project={withMedia(project)} next={{ slug: PROJECTS[(i + 1) % PROJECTS.length].slug }} />
    </>
  );
}
