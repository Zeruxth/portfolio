import type { MetadataRoute } from "next";
import { absolute, indexablePages } from "@/lib/seo";
import { HOME_OPEN } from "@/lib/site";

export const dynamic = "force-static";

/**
 * Every page worth finding, the hosted tools and project sites included. There is no
 * lastmod: the build has no honest date to give, and a made-up one is worse than none.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // empty while the homepage is closed; flipping HOME_OPEN lists everything
  if (!HOME_OPEN) return [];
  return indexablePages().map(({ page, images }) => ({
    url: absolute(page.path),
    ...(images.length && { images: images.map(absolute) }),
  }));
}
