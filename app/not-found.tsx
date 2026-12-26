import type { Metadata } from "next";
import PixelError from "@/components/PixelError";
import { PIXEL_PICTURES } from "@/content/not-found";
import { picture } from "@/lib/media";
import { NAME } from "@/lib/meta";

const title = `404, not found | ${NAME}`;
const description = "There is no page at this address.";

/** over the homepage's, which the layout would otherwise lend it */
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: true },
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
};

export default function NotFound() {
  // the smallest copy of each; a pixel never shows more than a sliver
  const pictures = PIXEL_PICTURES.map((src) => {
    const { srcSet } = picture(src);
    return srcSet ? srcSet.split(" ")[0] : src;
  });
  return (
    <>
      <h1 className="sr-only">404, page not found</h1>
      <PixelError pictures={pictures} />
    </>
  );
}
