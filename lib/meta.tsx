import type { Metadata } from "next";
import { NAME, SITE_NAME, SITE_URL, type Page } from "./seo";

export { NAME, PROFILES, ROLE, SITE_URL } from "./seo";

/** one page's title, description, canonical address and sharing card; the pages come from lib/seo.ts */
export function pageMeta(page: Page, type: "website" | "article" = "website"): Metadata {
  const { title, description, path } = page;
  const image = { url: page.image.src, width: 1200, height: 630, alt: page.image.alt };
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    authors: [{ name: NAME, url: `${SITE_URL}/about/` }],
    creator: NAME,
    alternates: { canonical: path },
    // results may show the pictures large, which is most of what there is to see here
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      ...(type === "article" && { authors: [`${SITE_URL}/about/`] }),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** a JSON-LD script; `<` is escaped so no string in the data can close the tag */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
