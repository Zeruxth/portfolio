"use client";

import { useEffect, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "@/lib/use-isomorphic-layout-effect";
import { LONGEST_WORD, MONO_ADVANCE, PREFIX } from "@/lib/sections";
import s from "./Band.module.css";

/** the rule never gets shorter than this, which is what fixes the type size */
const RULE_MIN = 60;
const GAPS = 20; // two 10px gaps
/** the .word line box, as a share of the em */
const LINE = 0.72;
/** the band gets this much of the panel before height, not width, caps the size */
const BAND_SHARE = 0.3;

/** a word cross-fades to the next while the rule animates its length */
function useFaded(word: string) {
  const [shown, setShown] = useState(word);
  const [fade, setFade] = useState(false);
  useEffect(() => {
    if (shown === word) return;
    setFade(true);
    const t = setTimeout(() => {
      setShown(word);
      setFade(false);
    }, 110);
    return () => clearTimeout(t);
  }, [word, shown]);
  return { shown, fade };
}

export default function Band({ prefix = PREFIX, word }: { prefix?: string; word: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const [fs, setFs] = useState<number | null>(null);
  // baseline offset in px; it depends on which face actually loaded,
  // and Trade Gothic and the fallback do not agree
  const [baseline, setBaseline] = useState(1);

  // The type size is fixed across sections, so it is set by the LONGEST word.
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const panel = el.parentElement;
      const cs = getComputedStyle(el);
      const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const byWidth =
        (inner - GAPS - RULE_MIN) /
        (MONO_ADVANCE * (PREFIX.length + LONGEST_WORD));
      const byHeight = panel
        ? (panel.clientHeight * BAND_SHARE - 32) / LINE
        : Number.POSITIVE_INFINITY;
      setFs(Math.max(24, Math.min(byWidth, byHeight)));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = probe.current;
    if (!el || fs === null) return;

    const read = () => {
      const cs = getComputedStyle(el);
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      ctx.font = `${fs}px ${cs.fontFamily}`;
      const m = ctx.measureText(PREFIX);
      const asc = m.fontBoundingBoxAscent;
      const desc = m.fontBoundingBoxDescent;
      const line = LINE * fs;
      // the word's margin box bottom is the band's content bottom, so this is
      // how far the baseline falls below it
      const baselineInBox = (line - (asc + desc)) / 2 + asc;
      setBaseline(line - baselineInBox);
    };

    read();
    void document.fonts?.ready.then(read);
  }, [fs]);

  const first = useFaded(prefix);
  const second = useFaded(word);

  // the entrance: on arrival, or once the send wipe has opened onto the page
  const [enter, setEnter] = useState<"wait" | "go">("wait");
  useEffect(() => {
    if (fs === null) return;
    const go = () => requestAnimationFrame(() => setEnter("go"));
    if (document.documentElement.dataset.wipe === "on") {
      window.addEventListener("wipe-open", go, { once: true });
      return () => window.removeEventListener("wipe-open", go);
    }
    go();
  }, [fs]);

  const size = fs ?? 200;
  const widthOf = (chars: number) => `${chars * MONO_ADVANCE * size}px`;

  return (
    <div
      ref={ref}
      className={s.band}
      data-ready={fs !== null}
      data-enter={enter}
      style={
        {
          "--band-fs": `${size}px`,
          "--band-baseline": `${baseline}px`,
        } as React.CSSProperties
      }
    >
      <span ref={probe} className={s.word} style={{ width: widthOf(prefix.length) }}>
        <span className={s.glyphs} data-fade={first.fade}>
          {first.shown}
        </span>
      </span>

      <span className={s.rule} />

      <span className={s.word} style={{ width: widthOf(word.length) }}>
        <span className={s.glyphs} data-fade={second.fade}>
          {second.shown}
        </span>
      </span>
    </div>
  );
}
