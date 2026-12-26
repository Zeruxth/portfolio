import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/meta";
import { HOME_OPEN } from "@/lib/site";

/**
 * Crawlers that collect pages to train AI models. The ones that let AI search
 * find and quote the site are other bots (OAI-SearchBot, Claude-SearchBot,
 * PerplexityBot…) and stay welcome under "*".
 */
const AI_TRAINING = ["GPTBot", "ClaudeBot", "CCBot", "Applebot-Extended", "meta-externalagent", "Amazonbot", "Bytespider"];

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_TRAINING, disallow: "/" },
    ],
    // nothing points search engines at the pages while the homepage is closed
    sitemap: HOME_OPEN ? `${SITE_URL}/sitemap.xml` : undefined,
  };
}
