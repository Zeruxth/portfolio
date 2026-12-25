/**
 * Fields come straight from the Selected Projects design (Figma 2098:1297):
 * title, description, disciplines, year and an optional note, plus one image.
 *
 * `image` is a path under /public. One square image per project is enough —
 * the collapsed row shows it at 48px in luminosity blend, the open row at 363px
 * in full colour.
 */
export interface Project {
  slug: string;
  title: string;
  /**
   * the short preview set in mono under the title on the projects list (and the
   * page's meta description); the inner page carries the longer `study.summary`
   */
  description: string;
  /** rendered slash-joined, spaced slashes: ["Editorial","Web"] -> EDITORIAL / WEB */
  disciplines: string[];
  year: string;
  /** optional third metadata line, e.g. "Graduation project" */
  note?: string;
  image: string;
  /** the inner page */
  study: CaseStudy;
}

/**
 * One tile in the media column. `ratio` is width / height and is what locks the
 * tile's shape: the column scales with the window and every tile keeps it.
 *
 * `src` is a path under /public. Null draws a labelled placeholder at the right
 * ratio, so the layout (and the sidebar alignment that hangs off it) is already
 * correct before the final exports land.
 */
export type Media =
  | {
      kind: "image";
      label: string;
      ratio: number;
      src: string | null;
      /** filled in by lib/media.ts: the text from content/alt.ts, and the smaller copies */
      alt?: string;
      picture?: Picture;
    }
  | {
      kind: "video";
      label: string;
      ratio: number;
      src: string;
      poster?: string;
      /** a lighter file for phones, where the original is far bigger than the tile */
      small?: string;
      /** filled in by lib/media.ts, as for an image */
      alt?: string;
      /** fills the tile around a video that doesn't cover it; match the video's own ground */
      ground?: string;
      /**
       * where the video sits in the tile, in % of the tile (left/width of its
       * width, top/height of its height), straight from the Figma frame.
       * Omitted, the video covers the tile.
       */
      frame?: Frame;
    }
  | {
      /** an animated piece drawn in code; see LIVE in components/CaseStudy */
      kind: "live";
      label: string;
      ratio: number;
      piece: "zoo-labels" | "zoo-logo" | "zoo-syrups" | "halach-illustrations" | "halach-book" | "festival-bracelets" | "riot-lockups" | "riot-logo" | "polyflora-film" | "riot-product" | "index-gallery-logo" | "index-posters" | "strena-scale";
      /** where the piece sits in the tile, in % of the tile, from the Figma frame */
      frame?: Frame;
      /** filled in by lib/media.ts: the pictures a piece draws with, by their path under /public */
      art?: Record<string, Picture>;
    };

/** a picture and the smaller copies of it (scripts/media.mts) */
export interface Picture {
  src: string;
  /** missing until the script has run; the original then does the job alone */
  srcSet?: string;
  w?: number;
  h?: number;
}

export interface Frame { left: number; top: number; width: number; height: number }

/** one or two tiles side by side */
export type MediaRow = Media[];

/**
 * A sidebar block and the rows it belongs to. The block's top lines up with the
 * top of its first row, then sticks and stacks as you scroll past.
 */
export interface Chapter {
  label: string;
  text: string;
  rows: MediaRow[];
}

export interface CaseStudy {
  /** the long description under the title */
  summary: string;
  link?: { label: string; href: string };
  /** a line under the summary crediting a collaborator, their handle linked */
  credit?: { text: string; name: string; href: string };
  /** rows shown beside the title block, before the first chapter */
  intro: MediaRow[];
  chapters: Chapter[];
}

/** Figma's wide slides: 809 x 424 */
const WIDE = 809 / 424;

/** an image tile; `file` is looked up in /public/projects/<slug>/ */
const img = (slug: string) => (label: string, file: string, ratio = 1): Media => ({
  kind: "image",
  label,
  ratio,
  src: `/projects/${slug}/${file}`,
});

/** a looping video tile; `name` is looked up in /public/projects/<slug>/videos/ (.mp4 + .jpg poster) */
const vid = (slug: string) =>
  (label: string, name: string, ratio = 1, extra: { ground?: string; frame?: Frame; src?: string; small?: string } = {}): Media => ({
    kind: "video",
    label,
    ratio,
    src: `/projects/${slug}/videos/${name}.mp4`,
    poster: `/projects/${slug}/videos/${name}.jpg`,
    ...extra,
  });

/** a page in /public. Pages serves it at its folder's address; `next dev` only at the file's */
const ownPage = (folder: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${folder}/${process.env.NODE_ENV === "development" ? "index.html" : ""}`;

const tma = img("the-monster-archetype");
const tmaVid = vid("the-monster-archetype");

const MONSTER_SUMMARY =
  "A research-based visual project exploring how monsters are depicted across cultures, and the recurring traits that shape the idea of the “monster.” Drawing on Rorschach as a way of looking at projection and interpretation, the project connects mythology, emotion and the way we continue to create monsters today.";

const ATTACK_SUMMARY =
  "A vinyl record and lyric booklet for Alon Eder’s My Life Is a Beautiful Attack. Inspired by the contrast between harshness and tenderness, the illustrations pair sharp, thorny plants with delicate objects and imagery drawn from the lyrics and meanings of the songs, bringing these opposing qualities together into one visual language.";

const attackImg = img("my-life-is-a-beautiful-attack");
const attackVid = vid("my-life-is-a-beautiful-attack");

const ZOO_SUMMARY =
  "ZOO is an Israeli distillery imagined as a living zoo, where every spirit becomes an animal and every botanical ingredient becomes part of its habitat. The identity builds this world through a restrained system of animal and botanical illustrations, playful language and packaging that turns each bottle into a different resident of the ZOO.";

const zooImg = img("zoo-distillery");

const SCREWED_SUMMARY =
  "We Are Screwed is an interactive book about bad decisions in history and the comfort of judging them in hindsight. Each case puts the reader back at the moment the decision was made, presenting the original choice alongside an alternative — without promising that choosing differently would have ended any better.";

const screwedImg = img("we-are-screwed");

const HAIFA_SUMMARY =
  "The identity for Haifa International Film Festival draws from camera optics and the experience of looking through a viewfinder. Focus markers, double framing lines and optical forms shape the visual language, while gradients extracted from film imagery introduce blur, light and depth. Together, these elements create a system that shifts between sharpness and distortion while staying rooted in the mechanics of the camera.";

const haifaImg = img("haifa-film-festival");
const haifaVid = vid("haifa-film-festival");

const SEA_SUMMARY =
  "In Front of the Sea is a boutique hospitality brand in Caesarea, shaped by the visual character of its surroundings. The identity draws from ancient mosaics, worn stone, sand and the Mediterranean landscape, translating these references into a quiet, contemporary visual language built around texture, pattern and a soft natural palette.";

const seaImg = img("in-front-of-the-sea");
const seaVid = vid("in-front-of-the-sea");

const RIOT_SUMMARY =
  "Polyflora is a speculative, plant-based alternative to conventional plastics, designed to disappear when no longer needed. Built around the idea “Isn’t Made to Last,” the project explores a different approach to everyday materials, combining organic textures, translucent forms, and structured typography to balance the natural and the engineered.";

const riotImg = img("blooming-riot");
const riotVid = vid("blooming-riot");

/** the landing page lives at public/blooming-riot/, outside the app's routes */
const RIOT_PAGE = ownPage("blooming-riot");

const INDEX_SUMMARY =
  "Index Gallery is a proposed visual identity for an exhibition space connected to the University of Haifa’s main library. The concept extends the library’s role of collecting, organizing, and sharing knowledge into the gallery, treating each exhibition as an entry in an ever-growing visual index.";

const indexImg = img("index-gallery");
const indexVid = vid("index-gallery");

/** the gallery's site lives at public/index-gallery/, outside the app's routes */
const INDEX_PAGE = ownPage("index-gallery");

const STRENA_SUMMARY =
  "Strena is an interactive Christmas greeting that transforms written messages into a digital snow globe.\nEach letter contributes to the formation of a snowflake, making the message itself responsible for the snow inside the globe. Once created, the globe can be shaken, shared with others, or printed as a physical greeting card.";

const strenaImg = img("strena");
const strenaVid = vid("strena");

/** the card itself lives at public/strena/, outside the app's routes */
const STRENA_PAGE = ownPage("strena");

export const PROJECTS: Project[] = [
  {
    slug: "strena",
    title: "Strena",
    // the list shows the full summary here, as one paragraph
    description: STRENA_SUMMARY.replace("\n", " "),
    disciplines: ["Generative Design", "Motion Design", "Web Design"],
    year: "2026",
    note: "Personal project",
    image: "/projects/strena/thumb.jpg",
    study: {
      summary: STRENA_SUMMARY,
      link: { label: "Link to the project", href: STRENA_PAGE },
      // the page is Figma 137:16. Photos are the final mockups (130:15212) cut to
      // squares; the videos are the real site, recorded frame by frame
      intro: [
        [strenaVid("Strena, the film", "hero", WIDE, {
          // hero.mp4 is the 32MB master; these two are what plays
          src: "/projects/strena/videos/hero-wide.mp4",
          small: "/projects/strena/videos/hero-small.mp4",
        })],
        [strenaVid("The globe changing as the greeting is typed", "typing"), strenaImg("T-shirt", "tee.jpg")],
      ],
      chapters: [
        {
          label: "The Research",
          text: "In 1966, Magono and Lee classified natural snow crystals into 80 types across eight groups. The shape of each crystal is influenced by the atmospheric conditions in which it forms.\n\nStrena adapts these principles to written language. The emotional tone of a greeting determines its temperature, its length defines the symmetry, and its individual letters set the crystal’s colours and influence its finer details. Warm greetings grow needles, neutral ones grow plates, and formal ones grow columns.\n\nThe same greeting, written the same way, will always generate the same snowflake.",
          rows: [
            [strenaVid("Website", "website", WIDE)],
            [strenaImg("Research booklet", "booklet.jpg"), strenaImg("Poster", "poster.jpg")],
            [strenaImg("Tote bag", "tote.jpg"), strenaImg("Scarf", "scarf.jpg")],
            [{ kind: "live", label: "Crystals on the temperature scale, from needles to columns", ratio: 961 / 172, piece: "strena-scale" }],
            [strenaVid("A greeting arrives on a phone", "phone"), strenaImg("Thermometer", "thermometer.jpg")],
          ],
        },
      ],
    },
  },
  {
    slug: "the-monster-archetype",
    title: "The monster archetype",
    // meta and copy are from the inner page (Figma 2123:4301), thumbnail from 2129:611
    description: "A 296-page illustrated book and interactive website examining how monsters represent emotions across cultures, combining visual research, original illustrations, and Rorschach-inspired experiences.",
    disciplines: ["Editorial Design", "Illustration", "Web Design"],
    year: "2026",
    note: "Graduation project",
    image: "/projects/the-monster-archetype/thumb.jpg",
    study: {
      summary: MONSTER_SUMMARY,
      link: { label: "Link to the project", href: "https://archetype.monster/" },
      // stills exported at 2x from Figma; videos compressed from the originals,
      // each framed and grounded as its Figma frame is
      intro: [
        [tma("Glyphs", "glyphs.png", WIDE)],
        [
          // sized so the finished shape lands where Figma has it: 346 of 474px
          // wide, centred (it spans 908 of the video's 1080px)
          tmaVid("Rorschach", "rorschach", 1, {
            ground: "#242424",
            frame: { left: 6.6, top: -4.25, width: 86.8, height: 108.5 },
          }),
          tma("Emotions", "emotions.png"),
        ],
      ],
      chapters: [
        {
          label: "The book",
          text: "The 296-page book brings the research together through a sequence of monsters, cultures and emotions. Historical imagery and academic research sit alongside original illustrations and Rorschach-inspired forms, using the visual language of the project to move between studying the monster and interpreting it.",
          rows: [
            [tma("Book — cover", "book-cover.jpg", WIDE)],
            [tma("Spread A", "spread-a.jpg"), tma("Spread B", "spread-b.jpg")],
            [tmaVid("Spread C", "spread-c"), tma("Spread D", "spread-d.jpg")],
            [tmaVid("Book — open", "book-open", WIDE, { ground: "#000000" })],
            [tma("Spread E", "spread-e.jpg"), tma("Spread F", "spread-f.jpg")],
          ],
        },
        {
          label: "The website",
          text: "The website extends the project into a more personal and interactive experience. A Rorschach-inspired test asks visitors to interpret ambiguous forms, while a visual guide and research section let them explore the monsters, emotions and ideas behind the project in different ways.",
          rows: [
            // the browser window as wide as Blooming Riot's: 65.05% of the tile, centred
            [tmaVid("Website", "website", WIDE, {
              ground: "#E5E5E5",
              frame: { left: 11.98, top: -39.33, width: 76.03, height: 181.35 },
            })],
            [tmaVid("Screen A", "screen-a", 1, {
                ground: "#1F1F1F",
                frame: { left: 4.03, top: -7.46, width: 91.94, height: 114.93 },
              }), tmaVid("Screen B", "screen-b", 1, {
                ground: "#1F1F1F",
                frame: { left: 8.29, top: -2.13, width: 83.41, height: 104.27 },
              })],
            [tma("Social preview", "social-preview.png", WIDE)],
          ],
        },
      ],
    },
  },
  {
    slug: "my-life-is-a-beautiful-attack",
    title: "My life is a beautiful attack",
    // meta and copy are from the inner page (Figma 2312:1463), thumbnail from 2316:1922
    description: "Vinyl artwork and a lyric booklet for Alon Eder’s album, pairing thorny plants and delicate objects with imagery drawn from the songs.",
    disciplines: ["Album Artwork", "Editorial Design", "Typography", "Illustration"],
    year: "2025",
    note: "Student project",
    image: "/projects/my-life-is-a-beautiful-attack/thumb.jpg",
    study: {
      summary: ATTACK_SUMMARY,
      // stills flattened from their Figma frames at 2x; the booklet is a video
      intro: [
        [attackImg("Record sleeve, opened", "sleeve.jpg", WIDE)],
        [attackImg("Birds", "birds.jpg"), attackImg("Heart in thorns", "heart.jpg")],
        [attackImg("Thorns at dusk", "thorns.jpg"), attackImg("Night", "night.jpg")],
        // the booklet flipping through, at the size and crop of its Figma frame (2312:1546)
        [attackVid("Lyric booklet, flipped through", "booklet", WIDE, {
          ground: "#000000",
          frame: { left: 11.227, top: -25.328, width: 77.546, height: 150.656 },
        })],
        [attackImg("Vinyl in the grass", "vinyl.jpg"), attackImg("Sleeves in the grass", "sleeves.jpg")],
      ],
      chapters: [],
    },
  },
  {
    slug: "zoo-distillery",
    title: "Zoo distillery",
    // meta and copy are from the inner page (Figma 2135:722), thumbnail from 2135:981
    description: "An imagined Israeli distillery where every spirit becomes an animal, connecting its character and habitat to the botanical ingredients used to make it.",
    disciplines: ["Branding", "Packaging", "Illustration"],
    year: "2026",
    note: "Student project",
    image: "/projects/zoo-distillery/thumb.jpg",
    study: {
      summary: ZOO_SUMMARY,
      // stills exported at 2x from Figma; the logo, labels and syrups are live
      intro: [
        // re-exported from Figma 2137:3174, with more room round the animals
        [zooImg("Animal illustrations", "animals.jpg", WIDE)],
        [zooImg("Labels", "labels.png"), zooImg("Tin", "tin.jpg")],
        [zooImg("Posters", "posters.jpg", WIDE)],
      ],
      chapters: [
        {
          label: "The visual system",
          text: "The visual system combines rough animal illustrations with a simple, hand-drawn logo that works almost like a stamp. Each product introduces a different animal, colour palette and composition, while the same drawing style and typographic language keep everything connected. This allows the packaging to change from bottle to bottle without losing the identity of ZOO.",
          rows: [
            [
              // drawn in the 472.5 scene of Figma 2145:6779, so it fills the tile as is
              { kind: "live", label: "Logo, animated", ratio: 1, piece: "zoo-logo" },
              zooImg("Tote bag", "tote.jpg"),
            ],
            [
              zooImg("Cans", "cans.jpg"),
              // the label sits in the tile as the panda can label does in Figma 2137:4848
              {
                kind: "live",
                label: "Labels, animated",
                ratio: 1,
                piece: "zoo-labels",
                frame: { left: 6.535, top: 4.521, width: 86.772, height: 91.089 },
              },
            ],
            [zooImg("Zoo map", "map.jpg", WIDE)],
            [
              // drawn in the 472.5 scene of Figma 2137:3355, so it fills the tile as is
              { kind: "live", label: "Syrup labels, animated", ratio: 1, piece: "zoo-syrups" },
              zooImg("Bottles", "bottles.jpg"),
            ],
          ],
        },
      ],
    },
  },
  {
    slug: "we-are-screwed",
    title: "We are screwed",
    // meta and copy are from the inner page (Figma 2176:614)
    description: "An interactive book about questionable decisions throughout history, inviting readers to revisit stupid decisions, consider alternatives, while trying to survive your choices.",
    disciplines: ["Book design", "Typography"],
    year: "2025",
    note: "Student project",
    image: "/projects/we-are-screwed/thumb.jpg",
    study: {
      summary: SCREWED_SUMMARY,
      // photo tiles flattened from their Figma stacks at 2x; the book and the
      // illustrations are live
      intro: [
        // the book itself, playable, in the first tile
        [{ kind: "live", label: "The interactive book", ratio: WIDE, piece: "halach-book" }],
        [screwedImg("Ballade des pendus", "photo-01.jpg"), screwedImg("First decision", "photo-02.jpg")],
        [screwedImg("Back cover", "photo-03.jpg"), screwedImg("Chapter spread", "photo-04.jpg")],
      ],
      chapters: [
        {
          label: "The visual system",
          text: "The visual system combines expressive cutouts and archival fragments with restrained typography. Images are isolated, layered and highlighted to work like clues around each historical decision, drawing attention to specific details and consequences. The typography stays minimal and structured, creating a clear framework around the more expressive image-making and keeping the book consistent throughout.",
          rows: [
            [{ kind: "live", label: "Outcome illustrations, animated", ratio: WIDE, piece: "halach-illustrations" }],
            [screwedImg("Cover", "photo-05.jpg"), screwedImg("Outcome spread", "photo-06.jpg")],
            [screwedImg("Archival spread", "photo-07.jpg"), screwedImg("Death spread", "photo-08.jpg")],
            [screwedImg("Endpapers", "endpaper.jpg", WIDE)],
            [screwedImg("Map spread", "photo-09.jpg"), screwedImg("Outcome page", "photo-10.jpg")],
            [screwedImg("Collage spread", "photo-11.jpg"), screwedImg("Engraving spread", "photo-12.jpg")],
          ],
        },
      ],
    },
  },
  {
    slug: "haifa-film-festival",
    title: "Haifa International Film Festival",
    // meta and copy are from the inner page (Figma 2183:2758), thumbnail from 2183:2844
    description: "A festival identity inspired by camera optics and viewfinders, using framing, focus, and image-driven gradients to create a flexible visual language.",
    disciplines: ["Festival Branding", "Visual Identity", "Web Design"],
    year: "2025",
    note: "Student project",
    image: "/projects/haifa-film-festival/thumb.jpg",
    study: {
      summary: HAIFA_SUMMARY,
      credit: { text: "The project was done in collaboration with", name: "@liatlaz", href: "https://www.instagram.com/liatlaz/" },
      // photo tiles flattened from their Figma stacks at 2x; the wristbands and
      // the programme zine are live
      intro: [
        [haifaImg("Posters", "posters.jpg", WIDE)],
        [
          { kind: "live", label: "Wristbands, animated", ratio: 1, piece: "festival-bracelets" },
          haifaImg("Daily programmes", "programmes.jpg"),
        ],
        [
          haifaImg("Tote bag", "tote.jpg"),
          // the motion poster at the poster's height in Figma 2189:3032 (353 of 472.5)
          haifaVid("Motion poster", "motion-poster", 1, {
            ground: "#191919",
            frame: { left: 28.97, top: 12.62, width: 42.06, height: 74.77 },
          }),
        ],
        // the site recording cropped to the browser window, as wide as Blooming Riot's: 65.05% of the tile, centred
        [haifaVid("Website", "website", WIDE, {
          ground: "#191919",
          frame: { left: 17.47, top: 12.54, width: 65.05, height: 74.91 },
        })],
        [haifaImg("Tickets", "tickets.jpg"), haifaImg("T-shirt", "t-shirt.jpg")],
        [
          haifaImg("Lanyards", "lanyards.jpg"),
          haifaImg("Daily programme", "programme.jpg"),
        ],
        [haifaImg("Invitation", "invitation.jpg", WIDE)],
      ],
      chapters: [],
    },
  },
  {
    slug: "in-front-of-the-sea",
    title: "In front of the sea Caesarea",
    // meta and copy are from the inner page (Figma 2196:667), thumbnail from 2196:783
    description: "A boutique hospitality brand in Caesarea, drawing inspiration from ancient mosaics, natural textures, and the surrounding Mediterranean landscape.",
    disciplines: ["Brand Identity", "Web Design"],
    year: "2025",
    image: "/projects/in-front-of-the-sea/thumb.jpg",
    study: {
      summary: SEA_SUMMARY,
      link: { label: "Link to the project", href: "https://infrontofthesea.com/" },
      // photo tiles flattened from their Figma stacks at 2x; the tile video is the
      // sea, sand and Caesarea footage redrawn in the mosaic tiles
      // (exports/caesarea-mosaic/render_zoom.py), cropped to the wide tile
      intro: [
        [seaVid("Website", "website", WIDE)],
        [seaImg("Towel", "towel.jpg"), seaImg("Invitation", "invitation.jpg")],
        [seaImg("Tote bag", "tote.jpg"), seaImg("Logo", "logo.jpg")],
        [seaVid("Mosaic tiles over sea, sand and Caesarea", "tiles", WIDE)],
        [seaImg("Poster", "poster.jpg"), seaImg("Instagram", "instagram.jpg")],
      ],
      chapters: [],
    },
  },
  {
    slug: "blooming-riot",
    title: "Blooming Riot // Polyflora",
    // meta and copy are from the inner page (Figma 2210:2076), thumbnail the poster's leaf
    description: "A speculative plant-based alternative to conventional plastics, developed around the idea that everyday products shouldn’t have to last forever.",
    disciplines: ["Brand Identity", "Visual Design", "Web Design"],
    year: "2025",
    note: "Student project",
    image: "/projects/blooming-riot/thumb.jpg",
    study: {
      summary: RIOT_SUMMARY,
      link: { label: "Link to the project", href: RIOT_PAGE },
      credit: { text: "The project was done in collaboration with", name: "@gyozan", href: "https://www.instagram.com/gyozan/" },
      // stills from their Figma fills at 2x; the film, the lockups, the logo, the
      // posters and the site are live or video (the site recording: exports/blooming-riot)
      intro: [
        [{ kind: "live", label: "PROTOCOL//POLYFLORA, the film", ratio: WIDE, piece: "polyflora-film" }],
        [riotImg("Tray set", "tray.jpg"), { kind: "live", label: "Lockups, animated", ratio: 1, piece: "riot-lockups" }],
        [{ kind: "live", label: "The logo, built", ratio: 1, piece: "riot-logo" }, riotImg("Leaf texture", "leaf.jpg")],
        [riotVid("Motion posters", "posters", WIDE, { ground: "#C6C6C6" })],
        // the product card opens on hover (Figma 2211:3717 → 2211:3554)
        [riotImg("Packaging: the cutlery set", "cutlery.jpg"), { kind: "live", label: "Product UI: the food bag card", ratio: 1, piece: "riot-product" }],
        [riotVid("The landing page", "website", WIDE, { ground: "#F5F7F5" })],
      ],
      chapters: [],
    },
  },
  {
    slug: "index-gallery",
    title: "Index gallery",
    // meta and copy are from the inner page (Figma 2224:2239), thumbnail from 2224:2352
    description: "A proposed identity for a university gallery connected to a library, treating each exhibition as an entry in an ever-growing visual index.",
    disciplines: ["Visual Identity", "Typography", "Exhibition Design", "Web Design"],
    year: "2025",
    note: "Student project",
    image: "/projects/index-gallery/thumb.jpg",
    study: {
      summary: INDEX_SUMMARY,
      link: { label: "Link to the project", href: INDEX_PAGE },
      credit: { text: "The project was done in collaboration with", name: "@fish___graphics", href: "https://www.instagram.com/fish___graphics/" },
      // photo tiles flattened from their Figma stacks at 2x; the logo and the
      // posters are live
      intro: [
        // main comp_3.mov from iCloud, at the 214.7 x 381.4 Figma frame on the gallery blue
        [indexVid("Motion identity", "main-comp", WIDE, {
          ground: "#2A58CD",
          frame: { left: 38.83, top: 12.14, width: 22.34, height: 75.72 },
        })],
        [
          { kind: "live", label: "Logo, animated", ratio: 1, piece: "index-gallery-logo" },
          indexImg("A-frame sign", "a-frame.jpg"),
        ],
      ],
      chapters: [
        {
          label: "The visual system",
          text: "The visual system operates on two levels. The gallery’s main identity draws from the structure and visual language of books, while individual exhibitions use a more detailed system inspired by indexes, catalogues, and classification. The contrast in scale and typography creates a distinction between the gallery and its exhibitions, while allowing both identities to work together.",
          rows: [
            [
              indexImg("Poster on the wall", "wall-poster.jpg"),
              { kind: "live", label: "Posters, from grid to print", ratio: 1, piece: "index-posters" },
            ],
            // the site recording (exports/index-gallery), framed as the Blooming Riot one is
            [indexVid("Website", "website", WIDE, { ground: "#27375F" })],
            [indexImg("Poster on the stairs", "stairs.jpg"), indexImg("Brochure", "brochure.jpg")],
          ],
        },
      ],
    },
  },
];

export const INTRO =
  "Hi, I’m Aki Yamin, a multidisciplinary visual designer who likes making cool shit. If it can be printed, clicked, watched or held, I’m probably interested. If it needs more than one of those, even better.";
