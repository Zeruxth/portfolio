import type { Metadata } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";
import { pageMeta } from "@/lib/meta";
import { sitePage } from "@/lib/seo";
import { SectionHoverProvider } from "@/lib/section-hover";
import { TabsProvider } from "@/lib/tabs";
import { WipeProvider } from "@/lib/wipe";
import Shell from "@/components/Shell";
import ScrollLine from "@/components/ScrollLine";
import "./globals.css";
import "./kinetic.css";

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-plex-mono",
  display: "swap",
});

// Trade Gothic and Plex have no Hebrew, so Hebrew letters fall through to Under.
// The file is cut down to Hebrew only, so its unicode-range keeps it off Latin text;
// variable, so it takes whatever weight the text around it asks for.
const hebrew = localFont({
  src: "./fonts/under-hebrew.woff2",
  weight: "100 900",
  variable: "--font-hebrew",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0590-05FF, U+FB1D-FB4F, U+20AA" }],
});

/** the homepage's; every other page sets its own */
export const metadata: Metadata = pageMeta(sitePage("/"));

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plexMono.variable} ${hebrew.variable}`}>
      <head>
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        {/* Trade Gothic Next Condensed. Add the production domain to the Adobe kit before deploying. */}
        <link rel="stylesheet" href="https://use.typekit.net/wbs6qzg.css" />
      </head>
      <body>
        <SectionHoverProvider>
          <TabsProvider>
            {/* the band and the tab bar live here, not in the pages, so they survive navigation */}
            <WipeProvider>
              <Shell>{children}</Shell>
            </WipeProvider>
          </TabsProvider>
        </SectionHoverProvider>
        <ScrollLine />
      </body>
    </html>
  );
}
