import type { Metadata } from "next";
import ClosedHome from "@/components/ClosedHome";
import KineticIntro from "@/components/KineticIntro";
import { INTRO } from "@/content/projects";
import { JsonLd, NAME, ROLE, pageMeta } from "@/lib/meta";
import { homeGraph, sitePage } from "@/lib/seo";
import { HOME_OPEN } from "@/lib/site";

// keep the closed note out of search results
export const metadata: Metadata = HOME_OPEN
  ? pageMeta(sitePage("/"))
  : { robots: { index: false, follow: false } };

export default function Home() {
  return (
    <>
      <h1 className="sr-only">
        {NAME}, {ROLE}
      </h1>
      <JsonLd data={homeGraph()} />
      {HOME_OPEN ? <KineticIntro text={INTRO} /> : <ClosedHome />}
    </>
  );
}
