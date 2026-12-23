/**
 * What search results, shared links and AI answers say about each page. None of
 * it shows on the site itself.
 *
 * Everything here is optional: a new project, smaller project or tool gets its
 * title, description, card, structured data and sitemap entry from its own content
 * file (see lib/seo.ts). An entry here replaces the title and description it would
 * have had, and picks a better picture for the card.
 */

/** the picture on a shared link; scripts/media.mts makes the 1200 x 630 card from it */
export interface Card {
  /** a path under /public */
  src: string;
  alt: string;
  /** set when the picture isn't close to 1.91:1 and shouldn't be cropped: the colour around it */
  ground?: string;
}

export interface Seo {
  title: string;
  /** up to ~160 characters; longer ones get cut in results */
  description: string;
  card?: Card;
}

/** the site's own card, for pages with no picture of their own */
export const SITE_CARD: Card = {
  src: "/opengraph-image.png",
  alt: "The AKI_WIP logo, an outlined panda head, inside a folder tab",
};

/** the menu's pages, by path */
export const PAGE_SEO = {
  "/": {
    title: "Aki Yamin | Brand & Visual Designer",
    description:
      "Multidisciplinary designer working across brand identity, typography, digital experiences, motion and creative tools. Explore selected projects and experiments by Aki Yamin.",
  },
  "/projects/": {
    title: "Design Projects – Branding, Books & Web Design | Aki Yamin",
    description:
      "Case studies by Aki Yamin: visual identities, spirits packaging, book design, a vinyl record, hospitality branding and interactive websites.",
  },
  "/about/": {
    title: "About Aki Yamin – Multidisciplinary Designer in Tel Aviv",
    description:
      "Aki Yamin is a multidisciplinary designer based in Tel Aviv: visual designer at Studio&more, freelancing since 2020, B.Des. in Visual Communication.",
  },
  "/smaller-projects/": {
    title: "Smaller Projects – Posters, Illustration & Motion | Aki Yamin",
    description:
      "One-offs by Aki Yamin: posters, playlist covers, illustration, animated greetings, interactive experiments and travel photography.",
  },
  "/tools/": {
    title: "Creative Tools & Figma Plugins for Designers | Aki Yamin",
    description:
      "Tools designed and built by Aki Yamin: storyboard animation, PDF book mockups, museum artwork search, a Figma vector plugin and a file converter.",
  },
  "/contact/": {
    title: "Contact Aki Yamin | Brand & Visual Designer",
    description:
      "Have a project, a job or a collaboration in mind? Get in touch with Aki Yamin about branding, web, editorial or motion design.",
  },
  "/questionnaire/": {
    title: "Brand Questionnaire | Aki Yamin",
    description: "Tell me about your brand.",
  },
} satisfies Record<string, Seo>;

/** a video of its own inside a case study, as opposed to a loop standing in for an image */
export interface Film {
  name: string;
  description: string;
  /** a still, under /public */
  still: string;
  embed: string;
  page: string;
  /** both from the film's page */
  uploaded: string;
  duration: string;
}

/** case studies, by slug */
export const PROJECT_SEO: Record<string, Seo & { otherNames?: string[]; film?: Film }> = {
  strena: {
    title: "Strena – Interactive Christmas Card Generator | Aki Yamin",
    description:
      "Generative design project that turns a written greeting into a snowflake inside a digital snow globe, to shake, share or print as a card.",
    card: {
      src: "/projects/strena/videos/website.jpg",
      alt: "The Strena website: a pink snow globe with a red crystal beside the greeting it was made from",
    },
  },
  "the-monster-archetype": {
    title: "The Monster Archetype – Book & Web Design | Aki Yamin",
    description:
      "Graduation project: a 296-page illustrated book and interactive website on how cultures picture monsters, built around Rorschach-inspired forms.",
    card: {
      src: "/projects/the-monster-archetype/glyphs.png",
      alt: "Dozens of monsters from different cultures drawn as thin white outlines on black",
    },
    otherNames: ["הארכיטיפ של המפלצת"],
  },
  "my-life-is-a-beautiful-attack": {
    title: "My Life Is a Beautiful Attack – Vinyl & Album Design | Aki Yamin",
    description:
      "Student project: vinyl record, sleeve and lyric booklet for Alon Eder’s album, illustrated with sharp, thorny plants and delicate objects from the songs.",
    card: {
      src: "/projects/my-life-is-a-beautiful-attack/sleeve.jpg",
      alt: "The opened record sleeve of My Life Is a Beautiful Attack, white with small panels of thorny plants",
    },
  },
  "zoo-distillery": {
    title: "Zoo Distillery – Spirits Branding & Packaging | Aki Yamin",
    description:
      "Student project: branding, labels and packaging for an imagined Israeli distillery where every spirit is an animal and every botanical its habitat.",
    card: {
      src: "/projects/zoo-distillery/posters.jpg",
      alt: "Three Zoo Distillery posters with animal and plant illustrations over large Hebrew type",
    },
  },
  "we-are-screwed": {
    title: "We Are Screwed – Experimental Book Design | Aki Yamin",
    description:
      "Student project: an interactive book about bad decisions in history. Pick a side, turn to the page and see how it ends. Collage, archives and typography.",
    card: {
      src: "/projects/we-are-screwed/thumb.jpg",
      alt: "The cover of We Are Screwed: a collage of animals, soldiers and archive scraps on white",
      ground: "#222222",
    },
    otherNames: ["הלך עלינו"],
  },
  "haifa-film-festival": {
    title: "Haifa Film Festival – Visual Identity Concept | Aki Yamin",
    description:
      "Student concept for the Haifa International Film Festival: a visual identity built on viewfinders, focus and gradients taken from film stills.",
    card: {
      src: "/projects/haifa-film-festival/posters.jpg",
      alt: "Three Haifa International Film Festival posters, each film still sharp inside the viewfinder frame and blurred outside it",
    },
  },
  "in-front-of-the-sea": {
    title: "In Front of the Sea – Hospitality Branding & Web Design | Aki Yamin",
    description:
      "Brand identity and website for a boutique hospitality brand in Caesarea, built from ancient mosaics, worn stone, sand and the Mediterranean.",
    card: {
      src: "/projects/in-front-of-the-sea/videos/website.jpg",
      alt: "A laptop on beach sand showing the In Front of the Sea website and its mosaic pattern",
    },
    otherNames: ["מול הים בקיסריה"],
  },
  "blooming-riot": {
    title: "Polyflora – Sustainable Material Branding | Aki Yamin",
    description:
      "Student project: brand identity, packaging and website for Polyflora, a speculative plant-based alternative to plastic that isn’t made to last.",
    card: {
      src: "/projects/blooming-riot/videos/posters.jpg",
      alt: "Three Polyflora posters: a leaf in sand, green samples in a lab and a cup made of the material",
    },
    otherNames: ["Polyflora"],
    film: {
      name: "PROTOCOL//POLYFLORA",
      description: "The film for Polyflora, a speculative plant-based alternative to plastic designed to disappear when it is no longer needed.",
      still: "/projects/blooming-riot/sea.jpg",
      embed: "https://player.vimeo.com/video/1103184489",
      page: "https://vimeo.com/1103184489",
      uploaded: "2025-07-21",
      duration: "PT1M11S",
    },
  },
  "index-gallery": {
    title: "Index Gallery – Gallery Branding & Web Design | Aki Yamin",
    description:
      "Student project: a proposed identity, posters, signage and website for a university library gallery, where every exhibition is an entry in an index.",
    card: {
      src: "/projects/index-gallery/wall-poster.jpg",
      alt: "Hands pressing a blue Index Gallery poster to a wall, outlined words in Hebrew, English and Arabic",
      ground: "#DEDEDE",
    },
  },
};

/** tools, by slug. `free` is only set where it has been checked */
export const TOOL_SEO: Record<string, Seo & { category: string; free?: boolean; features?: string[] }> = {
  inbetween: {
    title: "inbetween – AI Storyboard to Animation Tool | Aki Yamin",
    description:
      "Turn storyboards into animation with Claude: build your frames, set the timing on a timeline, describe the motion and export MP4 or HTML. Runs in the browser.",
    category: "MultimediaApplication",
    free: true,
    card: {
      src: "/tools/inbetween/og.png",
      alt: "The inbetween landing page: “You’ve got the frames. How should they move?” on a design grid",
    },
    features: ["Storyboard editor", "Timeline for holds and transitions", "Animation from written direction with Claude", "MP4 and HTML export"],
  },
  chomp: {
    title: "Chomp – File Converter for Mac & Windows | Aki Yamin",
    description: "A free, open-source desktop app for quick file conversions, compressing and everyday file tasks.",
    category: "UtilitiesApplication",
    free: true,
  },
  "sharpen-points": {
    title: "Sharpen Points – Figma Plugin for Straight Vector Paths | Aki Yamin",
    description: "A Figma plugin that turns curved vector paths into straight lines without redrawing them point by point.",
    category: "DesignApplication",
  },
  "book-spread": {
    title: "Book Spread Mockup Generator from PDF | Aki Yamin",
    description:
      "Free online book mockup tool: drop in a PDF or images, get realistic spreads and export PNGs or a page-turning video. Runs in your browser.",
    category: "DesignApplication",
    free: true,
    card: {
      src: "/tools/covers/book-spread-books.jpg",
      alt: "Spread Mockup in white serif type on purple, between black silhouettes of books",
    },
    features: ["PDF and image import", "Bleed removal", "Right-to-left and left-to-right books", "PNG, ZIP and video export"],
  },
  "art-downloader": {
    title: "Art Downloader – Museum Artwork Search & Citations | Aki Yamin",
    description:
      "Search open-access art from the Met, Cleveland, the Art Institute of Chicago and Wikimedia, get full-size images and APA, MLA or Chicago citations.",
    category: "EducationalApplication",
    free: true,
    card: {
      src: "/tools/covers/art-downloader.jpg",
      alt: "Art Downloader: a ready citation for an engraving beside its museum record",
      ground: "#DEDEDA",
    },
    features: ["Open-access museum search", "Full-size image links", "APA, MLA and Chicago citations", "ZIP export"],
  },
};

/**
 * Pages in /public that belong to a project rather than the Tools page. They are
 * written by hand, outside Next, so scripts/standalone.mts puts their head in.
 * The texts say what they are: two of them look like the real site of a place or a
 * company that doesn't exist.
 */
export interface Microsite extends Seo {
  path: string;
  /** the case study it belongs to */
  project: string;
  name: string;
  lang: string;
  type: "WebApplication" | "CreativeWork";
}

export const MICROSITES: Microsite[] = [
  {
    path: "/strena/",
    project: "strena",
    name: "Strena",
    lang: "en",
    type: "WebApplication",
    title: "Strena – Turn a Greeting into a Snow Globe | Aki Yamin",
    description:
      "Write a greeting and get a snow globe made from it. The words pick the crystal, the way weather does. Send it to someone as a link.",
    card: {
      src: "/strena/share-thin.png",
      alt: "A line-drawn snow globe beside the words “A letter becomes a crystal”",
    },
  },
  {
    path: "/blooming-riot/",
    project: "blooming-riot",
    name: "Polyflora landing page",
    lang: "en",
    type: "CreativeWork",
    title: "Polyflora – Concept Website for a Plant-Based Plastic | Aki Yamin",
    description:
      "Concept landing page for Polyflora, a speculative biodegradable material designed to disappear. A student design project, not a real product.",
    card: {
      src: "/projects/blooming-riot/videos/website.jpg",
      alt: "The Polyflora landing page: “Isn’t made to last” over a green and white gradient",
    },
  },
  {
    path: "/index-gallery/",
    project: "index-gallery",
    name: "Index Gallery website",
    lang: "he",
    type: "CreativeWork",
    title: "Index Gallery · גלריה אינדקס – Concept Website | Aki Yamin",
    description:
      "Concept website for Index Gallery, a proposed exhibition space at the University of Haifa’s library. A student design project, not the site of a real gallery.",
    card: {
      src: "/projects/index-gallery/a-frame.jpg",
      alt: "An orange Index Gallery A-frame sign in a university hall",
      ground: "#DEDEDE",
    },
  },
  {
    path: "/halach-alenu/",
    project: "we-are-screwed",
    name: "הלך עלינו",
    lang: "he",
    type: "CreativeWork",
    title: "הלך עלינו – ספר אינטראקטיבי על החלטות גרועות | אקי ימין",
    description: "הלך עלינו: על החלטות גרועות בהיסטוריה. ספר בחר־את־הרפתקתך האינטראקטיבי.",
    card: {
      src: "/projects/we-are-screwed/photo-05.jpg",
      alt: "כריכת הספר הלך עלינו: קולאז׳ של חיות, חיילים וגזרי ארכיון על רקע לבן",
      ground: "#222222",
    },
  },
];
