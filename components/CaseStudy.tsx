"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import type { Media, MediaRow, Project } from "@/content/projects";
import { useIsomorphicLayoutEffect } from "@/lib/use-isomorphic-layout-effect";
import { useNearby } from "@/lib/use-nearby";
import { ArrowCell } from "./ArrowCell";
import ZooLabels from "./ZooLabels";
import ZooLogo from "./ZooLogo";
import ZooSyrups from "./ZooSyrups";
import HalachIllustrations from "./HalachIllustrations";
import HalachBook from "./HalachBook";
import FestivalBracelets from "./FestivalBracelets";
import PolyfloraFilm from "./PolyfloraFilm";
import RiotProductCard from "./RiotProductCard";
import RiotLockups from "./RiotLockups";
import RiotLogo from "./RiotLogo";
import IndexPosters from "./IndexPosters";
import IndexGalleryLogo from "./IndexGalleryLogo";
import StrenaScale from "./StrenaScale";
import s from "./CaseStudy.module.css";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// the title's rule and the first chapter's rule land on the same pixel once stacked
const overlap = (i: number) => (i === 0 ? 1 : 0);

/** plays only while on screen, so a long page doesn't decode every video at once */
function LoopVideo({
  src,
  small,
  poster,
  style,
}: {
  src: string;
  small?: string;
  poster?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { rootMargin: "200px 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className={s.video}
      style={style}
      src={small ? undefined : BASE + src}
      poster={poster && BASE + poster}
      // the poster stands in until useNearby() sees it coming up
      preload={poster ? "none" : "metadata"}
      muted
      loop
      playsInline
    >
      {small && <source src={BASE + small} media="(max-width: 1100px)" type="video/mp4" />}
      {small && <source src={BASE + src} type="video/mp4" />}
    </video>
  );
}

/** how wide a tile comes out: its share of the column beside the 478px of sidebar and gaps, or of a phone */
const sizesFor = (across: number) =>
  `(max-width: 1100px) ${Math.round(100 / across)}vw, calc((100vw - 478px) / ${across})`;

function Tile({ media, subject, across, first }: { media: Media; subject: string; across: number; first: boolean }) {
  // "Labels" alone says nothing to image search; "Zoo distillery — Labels" does
  const name = (media.kind !== "live" && media.alt) || `${subject} — ${media.label}`;
  const style = { aspectRatio: String(media.ratio) };
  if (media.kind !== "live" && !media.src) {
    return (
      <div className={`${s.tile} ${s.placeholder}`} style={style}>
        <span>{media.label}</span>
      </div>
    );
  }
  // a strip, not a slide: it sets its own height
  if (media.kind === "live" && media.piece === "strena-scale") return <StrenaScale label={name} />;
  if (media.kind === "live") {
    return (
      <div className={`${s.tile} ${s.liveTile}`} style={style}>
        {media.piece === "zoo-labels" && <ZooLabels inset={media.frame} />}
        {media.piece === "zoo-logo" && <ZooLogo scale={0.8} />}
        {media.piece === "zoo-syrups" && <ZooSyrups />}
        {media.piece === "halach-illustrations" && <HalachIllustrations art={media.art} />}
        {media.piece === "halach-book" && <HalachBook />}
        {media.piece === "festival-bracelets" && <FestivalBracelets />}
        {media.piece === "polyflora-film" && <PolyfloraFilm />}
        {media.piece === "riot-product" && <RiotProductCard />}
        {media.piece === "riot-lockups" && <RiotLockups />}
        {media.piece === "riot-logo" && <RiotLogo />}
        {media.piece === "index-posters" && <IndexPosters />}
        {media.piece === "index-gallery-logo" && <IndexGalleryLogo />}
      </div>
    );
  }
  if (media.kind === "video") {
    const f = media.frame;
    return (
      <div
        className={`${s.tile} ${s.videoTile}`}
        style={{ ...style, background: media.ground }}
        role="img"
        aria-label={name}
      >
        <LoopVideo
          src={media.src}
          small={media.small}
          poster={media.poster}
          style={
            f && {
              left: `${f.left}%`,
              top: `${f.top}%`,
              width: `${f.width}%`,
              height: `${f.height}%`,
            }
          }
        />
      </div>
    );
  }
  return (
    <img
      className={s.tile}
      style={style}
      // the row on screen first comes first; the rest wait until they're near
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : undefined}
      srcSet={media.picture?.srcSet}
      sizes={sizesFor(across)}
      src={BASE + media.src}
      width={media.picture?.w}
      height={media.picture?.h}
      alt={name}
    />
  );
}

function Rows({ rows, subject, first = false }: { rows: MediaRow[]; subject: string; first?: boolean }) {
  return rows.map((row, i) => (
    <div key={i} className={s.row}>
      {row.map((m, k) => (
        <Tile key={k} media={m} subject={subject} across={row.length} first={first && i === 0} />
      ))}
    </div>
  ));
}

/**
 * The sidebar is a viewport-high column that never scrolls. Each block sits
 * level with the first row of its chapter and rides up with the page; when it
 * reaches the stack at the top it stops there. The next block slides up over
 * it and stops just under its heading, so the stack reads
 * title / THE BOOK / THE WEBSITE as you go. NEXT PROJECT sits at the very end.
 *
 * On a short screen a block's text can run past the bottom. Its heading still
 * stops at the stack, but the text keeps moving with the page, up under the
 * heading, until its last line shows. A block only rests below the one above
 * ends, so that last line arrives just as the next block does.
 *
 * Positions are written straight to the DOM on scroll — no React render per frame.
 *
 * Below the desktop layout there is no room beside the images, so the column
 * comes apart: each block goes in front of its own chapter's images (--o is
 * that reading order) and NEXT PROJECT goes after the last of them.
 */
export default function CaseStudy({ project, next }: { project: Project; next: Pick<Project, "slug"> }) {
  const study = project.study;
  const scroller = useRef<HTMLDivElement>(null);
  useNearby(scroller);
  const side = useRef<HTMLElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const blocks = useRef<(HTMLElement | null)[]>([]);
  const anchors = useRef<(HTMLElement | null)[]>([]);
  // measured: where each block rests, its heading height and its full height;
  // and for text that doesn't fit, how far it moves and over which stretch of the page
  const geo = useRef<{ rest: number[]; shut: number[]; open: number[]; over: number[]; from: number[]; run: number[] }>({
    rest: [], shut: [], open: [], over: [], from: [], run: [],
  });

  const place = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const { rest, shut, open, over, from, run } = geo.current;
    const top = el.scrollTop;
    let stack = 0;
    const ys: number[] = [];
    for (let i = 0; i < rest.length; i++) {
      ys[i] = Math.max(stack, rest[i] - top);
      stack += shut[i] - overlap(i);
    }
    for (let i = 0; i < rest.length; i++) {
      const b = blocks.current[i];
      if (!b) continue;
      const y = Math.round(ys[i]);
      b.style.transform = `translateY(${y}px)`;
      // the next block slides over this one; cut this one off at its top edge
      // so nothing peeks out underneath
      const room = i < rest.length - 1 ? Math.round(ys[i + 1]) - y : Infinity;
      const hidden = Math.max(0, Math.round(open[i]) - room);
      b.style.clipPath = hidden ? `inset(0 0 ${hidden}px 0)` : "";
      b.dataset.folded = String(hidden > 0);
      // only a stacked heading is on screen and has somewhere to go back to
      const go = b.querySelector<HTMLElement>("[data-go]");
      if (go) go.tabIndex = hidden > 0 ? 0 : -1;
      const moved = run[i] ? over[i] * Math.min(1, Math.max(0, (top - from[i]) / run[i])) : 0;
      const text = b.querySelector<HTMLElement>("[data-body]")?.firstElementChild as HTMLElement | null;
      if (text) text.style.transform = moved ? `translateY(${-Math.round(moved)}px)` : "";
    }
  }, []);

  const measure = useCallback(() => {
    const n = blocks.current.length;
    const rest: number[] = [];
    const shut: number[] = [];
    const open: number[] = [];
    for (let i = 0; i < n; i++) {
      const b = blocks.current[i];
      if (!b) continue;
      const head = b.querySelector<HTMLElement>("[data-head]")!;
      const body = b.querySelector<HTMLElement>("[data-body]")!;
      // fractional heights, so stacked rules land on the same pixel rather than one apart
      const content = body.firstElementChild!.firstElementChild!;
      const h = (el: Element) => el.getBoundingClientRect().height;
      const border = h(b) - h(head) - h(body);
      shut[i] = h(head) + border;
      open[i] = shut[i] + h(content);
      // level with the chapter's first row, but never on top of the block above
      const anchor = i === 0 ? 0 : anchors.current[i]?.offsetTop ?? 0;
      rest[i] = i === 0 ? 0 : Math.max(anchor, rest[i - 1] + open[i - 1]);
    }
    // what the text has to clear: the bottom of the view, and for the last block NEXT PROJECT
    const view = scroller.current?.clientHeight ?? 0;
    const last = (scroller.current?.scrollHeight ?? 0) - view;
    const over: number[] = [];
    const from: number[] = [];
    const run: number[] = [];
    let stack = 0;
    for (let i = 0; i < rest.length; i++) {
      const limit = i === rest.length - 1 ? view - (foot.current?.offsetHeight ?? 0) : view;
      over[i] = Math.max(0, Math.max(stack, rest[i] - last) + open[i] - limit);
      // from where it stops at the stack, or earlier if the page would end first
      from[i] = Math.min(rest[i] - stack, Math.max(0, last - over[i]));
      run[i] = Math.min(over[i], last - from[i]);
      stack += shut[i] - overlap(i);
    }
    geo.current = { rest, shut, open, over, from, run };
    place();
  }, [place]);

  useIsomorphicLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    // the scroller for height, the sidebar for text reflow, the chapters for
    // where they land; the blocks themselves change height as they fold, so not them
    if (scroller.current) ro.observe(scroller.current);
    if (side.current) ro.observe(side.current);
    anchors.current.forEach((a) => a && ro.observe(a));
    // webfonts change the text heights after first paint
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(place);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [place]);

  // clicking a stacked heading takes you back to where that block rests
  const goTo = (i: number) => {
    const el = scroller.current;
    if (!el) return;
    const { rest, shut } = geo.current;
    const stack = shut.slice(0, i).reduce((a, h, k) => a + h - overlap(k), 0);
    el.scrollTo({ top: Math.max(0, rest[i] - stack), behavior: "smooth" });
  };

  // tabbing to a link that's still below the view brings the end of its text up
  const reveal = (e: React.FocusEvent<HTMLElement>) => {
    const el = scroller.current;
    const i = blocks.current.indexOf(e.target.closest("section"));
    if (!el || i === -1 || !geo.current.over[i]) return;
    if (e.target.getBoundingClientRect().bottom > el.getBoundingClientRect().bottom) {
      el.scrollTop = geo.current.from[i] + geo.current.run[i];
    }
  };

  return (
    <div className={s.scroller} ref={scroller}>
      <div className={s.layout}>
        <aside className={s.side} ref={side}>
          <div className={s.stack} onFocus={reveal}>
            <section
              className={`${s.block} ${s.intro}`}
              style={{ "--o": 0 } as React.CSSProperties}
              ref={(el) => { blocks.current[0] = el; }}
            >
              <div data-head className={s.introHead}>
                <Link href="/projects" className={s.back} aria-label="Back to Projects" data-arrow-host>
                  <ArrowCell corner="topLeft" />
                </Link>
                <h1 className={s.title} data-clickable onClick={() => goTo(0)}>
                  <button type="button" className={s.go} data-go tabIndex={-1}>
                    {project.title}
                  </button>
                </h1>
              </div>
              <div data-body className={s.body}>
                <div className={s.bodyIn}>
                  <div className={s.introBody}>
                    <ul className={s.meta}>
                      <li>
                        {/* a tag never splits; lines break after a slash */}
                        {project.disciplines.map((d, k) => (
                          <span key={d}>
                            <span className={s.tag}>
                              {d}
                              {k < project.disciplines.length - 1 && "\u00a0/"}
                            </span>
                            {" "}
                          </span>
                        ))}
                      </li>
                      <li>{project.year}</li>
                      {project.note && <li>{project.note}</li>}
                    </ul>
                    <p className={s.text}>{study.summary}</p>
                    {study.credit && (
                      <p className={s.text}>
                        {study.credit.text}{" "}
                        <a className={s.inlineLink} href={study.credit.href} target="_blank" rel="noreferrer">
                          {study.credit.name}
                        </a>
                      </p>
                    )}
                    {study.link && (
                      <a
                        className={s.link}
                        href={study.link.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {study.link.label}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {study.chapters.map((c, i) => (
              <section
                key={c.label}
                className={s.block}
                style={{ "--o": 2 * (i + 1) } as React.CSSProperties}
                ref={(el) => { blocks.current[i + 1] = el; }}
              >
                <h2 data-head data-clickable className={s.label} onClick={() => goTo(i + 1)}>
                  <button type="button" className={s.go} data-go tabIndex={-1}>
                    {c.label}
                  </button>
                </h2>
                <div data-body className={s.body}>
                  <div className={s.bodyIn}>
                    <p className={`${s.text} ${s.chapterText}`}>{c.text}</p>
                  </div>
                </div>
              </section>
            ))}
          </div>

          <div className={s.foot} ref={foot}>
            {/* the way back, down here too once the top is a long scroll away; phone only */}
            <Link href="/projects" className={s.prev} data-arrow-host>
              <ArrowCell corner="inline" />
              <span className={s.nextLabel}>Back</span>
            </Link>
            <Link href={`/projects/${next.slug}`} className={s.next} data-arrow-host>
              <span className={s.nextLabel}>Next project</span>
              <ArrowCell corner="inline" />
            </Link>
          </div>
        </aside>

        <div className={s.media}>
          <div className={s.chapter} style={{ "--o": 1 } as React.CSSProperties}>
            <Rows rows={study.intro} subject={project.title} first />
          </div>
          {study.chapters.map((c, i) => (
            <div
              key={c.label}
              className={s.chapter}
              style={{ "--o": 2 * (i + 1) + 1 } as React.CSSProperties}
              ref={(el) => { anchors.current[i + 1] = el; }}
            >
              <Rows rows={c.rows} subject={project.title} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
