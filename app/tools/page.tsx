import ToolList from "@/components/ToolList";
import { TOOLS } from "@/content/tools";
import { toolWithMedia } from "@/lib/media";
import { JsonLd, pageMeta } from "@/lib/meta";
import { sitePage, toolsGraph } from "@/lib/seo";

export const metadata = pageMeta(sitePage("/tools/"));

export default function Tools() {
  return (
    <>
      <h1 className="sr-only">Tools</h1>
      <JsonLd data={toolsGraph()} />
      <ToolList tools={TOOLS.map(toolWithMedia)} />
    </>
  );
}
