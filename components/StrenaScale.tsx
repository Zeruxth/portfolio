"use client";

import { useEffect, useRef, useState } from "react";
import localFont from "next/font/local";
import { useIsomorphicLayoutEffect } from "@/lib/use-isomorphic-layout-effect";
import { CRYSTALS, type Crystal } from "./strena-scale-art";
import s from "./StrenaScale.module.css";

/**
 * The strip between the mockups and the last pair on the Strena page
 * (Figma 166:633, phone 167:2): crystals standing on a temperature scale, each
 * where its own greeting landed. A pin slides along the scale and back, resting
 * a little under every crystal, and the one it stands under fills with colour.
 *
 * The strip keeps its type and its hairlines at their drawn size: a narrower
 * column gets smaller globes, a phone gets five of them, and only a column
 * wider than the Figma frame scales everything up.
 */
const under = localFont({ src: "../app/fonts/under-scale.woff2", weight: "100 900", display: "swap", preload: false });

const INK = "#121212";
const FRAME = 961;
const PAD = 16;
const COLD = 30;
/** the site's globe radius, which the crystals are drawn in */
const R = 380;
/** from one crystal to the next, resting included */
const STEP = 1500;
/** the part of a step spent standing still, half at each end */
const REST = 0.4;
/** the lines over a globe, colder ones get more */
const LINES = [
  [R * 0.5, R * 0.985],
  [R * 0.985, R * 0.36],
  [R * 0.86, R * 0.985],
];
const FAMILIES = ["N · Needle", "P · Plane", "C · Column"];

const WIDE = { h: 172, y: 46, r: 28, rule: 100, big: 14, small: 6, every: 1, temp: 134, names: 160, still: 6, show: CRYSTALS };
const PHONE = { h: 152, y: 38, r: 22, rule: 84, big: 11, small: 5, every: 2, temp: 117, names: 140, still: 2, show: [1, 3, 5, 7, 9].map((i) => CRYSTALS[i]) };

const smooth = (t: number) => t * t * (3 - 2 * t);
const degrees = (v: number) => `${v < 0.05 ? "" : "−"}${v.toFixed(1)}°C`;

function Outline({ crystal, scale }: { crystal: Crystal; scale: number }) {
  return (
    <g fill="none" stroke={INK} strokeWidth={0.5 / scale} strokeLinejoin="round">
      <circle r={R} />
      {crystal.layers.map((l, i) => <path key={i} d={l.d} />)}
      <circle r={R * 0.05} />
    </g>
  );
}

function Coloured({ crystal }: { crystal: Crystal }) {
  return (
    <>
      <circle r={R} fill={crystal.c} />
      {crystal.layers.map((l, i) => (
        <g key={i} fillRule="evenodd">
          {l.ed && <path d={l.ed} fill={l.edge} />}
          <path d={l.d} fill={l.fill} />
        </g>
      ))}
      {crystal.dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill="#111" />)}
      {crystal.line && LINES.slice(0, crystal.rings).map(([rx, ry], i) => (
        <ellipse key={i} rx={rx} ry={ry} fill="none" stroke={crystal.line!} strokeWidth={6} />
      ))}
      <circle r={R * 0.05} fill="#fff" />
    </>
  );
}

export default function StrenaScale({ label }: { label: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const [column, setColumn] = useState(FRAME);

  useIsomorphicLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const read = () => setColumn(Math.round(el.getBoundingClientRect().width) || FRAME);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const w = Math.min(column, FRAME);
  const L = w < 600 ? PHONE : WIDE;
  const run = w - PAD * 2;
  const r = Math.min(L.r, (L.r * run) / (L === WIDE ? FRAME - PAD * 2 : 308));
  const scale = r / R;
  const at = (t: number) => PAD + (run * -t) / COLD;
  const still = at(L.show[L.still].t);

  useEffect(() => {
    const el = svg.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colours = [...el.querySelectorAll<SVGGElement>("[data-colour]")];
    const pin = el.querySelector<SVGGElement>("[data-pin]")!;
    const temp = el.querySelector<SVGTextElement>("[data-temp]")!;
    const xs = L.show.map((c) => at(c.t));
    const legs = xs.length - 1;
    // the number never runs off the ends of the strip
    const edge = PAD + 32;

    const draw = (ms: number) => {
      // there and back; both ends are where it turns, so the loop has no seam
      const p = (ms / STEP) % (legs * 2);
      const q = p < legs ? p : legs * 2 - p;
      const i = Math.min(legs - 1, Math.floor(q));
      const e = smooth(Math.min(1, Math.max(0, (q - i - REST / 2) / (1 - REST))));
      const x = xs[i] + (xs[i + 1] - xs[i]) * e;
      colours.forEach((g, j) => g.setAttribute("opacity", String(j === i ? 1 - e : j === i + 1 ? e : 0)));
      pin.setAttribute("transform", `translate(${x.toFixed(2)} 0)`);
      temp.setAttribute("x", Math.min(w - edge, Math.max(edge, x)).toFixed(2));
      temp.textContent = degrees(((x - PAD) / run) * COLD);
    };

    // starts from the crystal it was drawn standing under, and stops off screen
    let ms = L.still * STEP;
    let last = 0;
    let raf = 0;
    const tick = (now: number) => {
      if (last) ms += Math.min(100, now - last);
      last = now;
      draw(ms);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // everything the drawing depends on follows from the width
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w]);

  const ticks = Array.from({ length: COLD / L.every + 1 }, (_, i) => i * L.every)
    .map((d) => `M${(PAD + (run * d) / COLD).toFixed(2)} ${L.rule}v${d % 10 ? L.small : L.big}`)
    .join("");

  return (
    <svg ref={svg} className={`${s.scale} ${under.className}`} viewBox={`0 0 ${w} ${L.h}`} role="img" aria-label={label}>
      {L.show.map((c, i) => (
        <g key={c.t} transform={`translate(${at(c.t).toFixed(2)} ${L.y}) scale(${scale.toFixed(5)})`}>
          <Outline crystal={c} scale={scale} />
          <g data-colour opacity={i === L.still ? 1 : 0}><Coloured crystal={c} /></g>
        </g>
      ))}
      <path d={`M${PAD} ${L.rule}h${run}${ticks}`} fill="none" stroke={INK} strokeWidth={0.5} />
      <g data-pin transform={`translate(${still.toFixed(2)} 0)`}>
        <path d={`M0 ${L.y + r}V${L.rule}`} stroke={INK} strokeWidth={0.5} />
        <circle cy={L.rule} r={3} fill={INK} />
      </g>
      <text data-temp className={s.temp} x={still} y={L.temp}>{degrees(-L.show[L.still].t)}</text>
      {FAMILIES.map((name, i) => (
        <text key={name} className={s.name} x={PAD + (run * i) / 3} y={L.names}>{name}</text>
      ))}
      {L === WIDE && [10, 20, 30].map((d) => (
        <text key={d} className={`${s.name} ${s.end}`} x={PAD + (run * d) / COLD - (d < COLD ? 12 : 0)} y={L.names}>
          −{d}°C
        </text>
      ))}
    </svg>
  );
}
