/**
 * The 404: three digits drawn in thin lines of stretched pixels. Each pixel is a
 * letter on one of the hero's grounds, or a sliver of a project, and swaps on its
 * own. It moves in bursts with stops between them: a burst takes the whole thing
 * towards all letters, a mix, or nearly all pictures, then everything holds still.
 *
 * It arrives from the floor: every pixel shoots up as one long stretched streak,
 * the top ones first, and then its lower edge snaps up after it into place.
 *
 * Like lib/kinetic.ts: React owns the box, this owns what is in it.
 */

import { GROUNDS, INK } from "./palette";

const LETTERS = "404NOTFOUND404AKYM".split("");
/** how much of the 404 is pictures at each stop; never all, so its colours keep it readable */
const STOPS = [0, 0.55, 0.85, 0.5];
/** seconds: a stop, a burst, one pixel's swap */
const HOLD = [1.5, 2.6] as const;
const BURST = [1.4, 2.4] as const;
const SWAP = 0.34;
/** seconds, on arrival: a streak's way up, how far its lower edge trails, and the spread of the starts */
const RISE = 0.5;
const TRAIL = 0.24;
const BY_HEIGHT = 0.55;
const BY_CHANCE = 0.4;
/** how many pixels that had no need to change do anyway, per burst */
const STRAY = 0.14;
/** a pixel's share of its line, against its neighbours' */
const WEIGHTS = [0.35, 0.5, 0.8, 1.2, 2, 3];
/** below this the digits are the tall, narrow ones */
const NARROW = 600;

const rnd = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(a: readonly T[]) => a[rnd(a.length)];
const range = ([a, b]: readonly [number, number]) => a + Math.random() * (b - a);
function shuffled<T>(list: readonly T[]): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** one unbroken vertical line, a column wide; y from 0 to 1 */
interface Line { col: number; from: number; to: number; single?: boolean }
interface Shape { cols: number; lines: Line[] }

function wideShape(): Shape {
  const D = 9, GAP = 1.5, STEM = D - 2, BAR = 0.62, T = 0.095;
  const lines: Line[] = [];
  const four = (o: number) => {
    // the diagonal: one step per column, down to the bar
    const step = BAR / STEM;
    for (let c = 0; c < STEM; c++) lines.push({ col: o + c, from: BAR - step * (c + 1), to: BAR - step * c });
    for (let c = 0; c < D; c++) if (c !== STEM) lines.push({ col: o + c, from: BAR, to: BAR + T, single: true });
    lines.push({ col: o + STEM, from: 0, to: 1 });
  };
  const zero = (o: number) => {
    for (const c of [0, D - 1]) lines.push({ col: o + c, from: T, to: 1 - T });
    for (let c = 1; c < D - 1; c++) {
      lines.push({ col: o + c, from: 0, to: T, single: true }, { col: o + c, from: 1 - T, to: 1, single: true });
    }
  };
  four(0);
  zero(D + GAP);
  four(2 * (D + GAP));
  return { cols: 3 * D + 2 * GAP, lines };
}

function narrowShape(): Shape {
  const GAP = 0.55;
  const rows = [1.5, 0.6, 1.5, 0.7, 1.25, 1, 0.55, 1.6, 0.85];
  const sum = rows.reduce((a, b) => a + b);
  const y = [0];
  for (const r of rows) y.push(y[y.length - 1] + r / sum);
  const lines: Line[] = [];
  const four = (o: number) => {
    lines.push({ col: o + 3, from: 0, to: y[2] }, { col: o + 2, from: y[2], to: y[3] }, { col: o + 1, from: y[3], to: y[5] });
    for (let c = 0; c < 6; c++) lines.push({ col: o + c, from: y[5], to: y[6], single: true });
    lines.push({ col: o + 4, from: 0, to: y[5] }, { col: o + 4, from: y[6], to: 1 });
  };
  const o = 6 + GAP;
  four(0);
  for (let c = 1; c < 4; c++) {
    lines.push({ col: o + c, from: 0, to: y[1], single: true }, { col: o + c, from: y[8], to: 1, single: true });
  }
  for (const c of [0, 4]) lines.push({ col: o + c, from: y[1], to: y[8] });
  four(o + 5 + GAP);
  return { cols: 17 + 2 * GAP, lines };
}

interface Pixel {
  el: HTMLElement;
  col: number;
  /** where it is in its line right now, 0 to 1 of the whole height */
  y: number;
  h: number;
  weight: number;
  goal: number;
  picture: boolean;
  /** the picture it shows, or "" */
  src: string;
  /** its ground's index, -1 under a picture */
  ground: number;
  /** seconds into the burst at which it swaps, and what to; null when it stays */
  due: { at: number; picture: boolean } | null;
  /** when it leaves the floor, in seconds */
  start: number;
  swap: { face: HTMLElement; k: number; dx: number; dy: number } | null;
}

export function mountPixels(box: HTMLElement, pictures: string[]): () => void {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const family = getComputedStyle(box).fontFamily;
  const ctx = document.createElement("canvas").getContext("2d")!;
  let dead = false, frameId = 0;
  let shape = "";
  let pixels: Pixel[] = [];
  let lines: { from: number; to: number; pixels: Pixel[] }[] = [];

  // a pixel only turns to a picture that is already here, so none opens onto nothing
  const ready: string[] = [];
  const loading = pictures.map((src) => {
    const img = new Image();
    img.src = src;
    return img.decode().then(() => { ready.push(src); }, () => {});
  });
  const project = (src: string) => src.slice(0, src.lastIndexOf("/"));
  /**
   * The picture for a pixel: never one already showing close by, not even from the
   * same project if that can be helped, and otherwise the one showing least.
   */
  function deal(p: Pixel): string {
    const shown = pixels.filter((q) => q !== p && q.src);
    // wider than touching: pixels slide along their lines as they stretch
    const near = shown.filter(
      (q) => Math.abs(q.col - p.col) < 2.6 && q.y < p.y + p.h + 0.14 && p.y < q.y + q.h + 0.14,
    );
    const pictures = new Set(near.map((q) => q.src));
    const projects = new Set(near.map((q) => project(q.src)));
    const apart = ready.filter((src) => !pictures.has(src));
    const fresh = apart.filter((src) => !projects.has(project(src)));
    const from = shuffled(fresh.length ? fresh : apart.length ? apart : ready);
    const uses = (src: string) => shown.filter((q) => q.src === src).length;
    // it was here a moment ago, so it comes last
    return from.reduce((best, src) => (uses(src) + +(src === p.src) < uses(best) + +(best === p.src) ? src : best));
  }

  function letterFace(p: Pixel): HTMLElement {
    // never the ground of a pixel it touches
    const near = new Set(
      pixels
        .filter((q) => q !== p && Math.abs(q.col - p.col) < 1.2 && q.y <= p.y + p.h + 0.002 && p.y <= q.y + q.h + 0.002)
        .map((q) => q.ground),
    );
    const free = GROUNDS.map((_, i) => i).filter((i) => !near.has(i));
    p.src = "";
    p.ground = free.length ? pick(free) : rnd(GROUNDS.length);

    const letter = pick(LETTERS);
    const m = ctx.measureText(letter);
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    // most letters fit their pixel; the rest are blown up and cut by it
    const zoom = Math.random() < 0.65 ? 1.12 : 0.72;
    const at = () => (zoom > 1 ? 0.5 : Math.random());
    const x = -m.actualBoundingBoxLeft + w * (1 - zoom) * at();
    const y = -m.actualBoundingBoxAscent + h * (1 - zoom) * at();

    const face = document.createElement("div");
    face.style.cssText = `position:absolute;inset:0;overflow:hidden;background:${GROUNDS[p.ground]}`;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    // no aspect ratio to keep, so the letter stretches with its pixel
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("viewBox", `${x} ${y} ${w * zoom} ${h * zoom}`);
    svg.style.cssText = "position:absolute;width:100%;height:100%";
    const text = document.createElementNS(NS, "text");
    text.textContent = letter;
    Object.assign(text.style, { fontFamily: family, fontWeight: "700", fontSize: "200px", fill: INK });
    svg.appendChild(text);
    face.appendChild(svg);
    return face;
  }

  function pictureFace(p: Pixel): HTMLElement {
    p.ground = -1;
    const zoom = 1 + Math.random() * 1.1;
    const img = document.createElement("img");
    p.src = deal(p);
    img.src = p.src;
    img.alt = "";
    img.style.cssText =
      `position:absolute;object-fit:cover;width:${zoom * 100}%;height:${zoom * 100}%;` +
      `left:${(1 - zoom) * 100 * Math.random()}%;top:${(1 - zoom) * 100 * Math.random()}%`;
    const face = document.createElement("div");
    face.style.cssText = "position:absolute;inset:0;overflow:hidden";
    face.appendChild(img);
    return face;
  }

  const faceFor = (p: Pixel) => (p.picture ? pictureFace(p) : letterFace(p));

  function lay() {
    for (const line of lines) {
      const sum = line.pixels.reduce((a, p) => a + p.weight, 0);
      let y = line.from;
      for (const p of line.pixels) {
        p.y = y;
        p.h = ((line.to - line.from) * p.weight) / sum;
        y += p.h;
        p.el.style.top = `${p.y * 100}%`;
        p.el.style.height = `calc(${p.h * 100}% + 0.6px)`; // over the seam
      }
    }
  }

  const out = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 4);

  /** the arrival: draws each pixel between the floor and its place; true once all are in */
  function rise(): boolean {
    let done = true;
    for (const p of pixels) {
      const t = clock - p.start;
      const top = 1 + (p.y - 1) * out(t / RISE);
      const bottom = 1 + (p.y + p.h - 1) * out((t - TRAIL) / RISE);
      p.el.style.visibility = t > 0 ? "" : "hidden";
      p.el.style.top = `${top * 100}%`;
      p.el.style.height = `calc(${(bottom - top) * 100}% + 0.6px)`;
      if (t < RISE + TRAIL) done = false;
    }
    return done;
  }

  function build() {
    const next = box.clientWidth < NARROW ? "narrow" : "wide";
    if (next === shape) return; // it is all in percentages, so any other resize takes care of itself
    shape = next;
    const { cols, lines: plan } = next === "narrow" ? narrowShape() : wideShape();
    box.textContent = "";
    pixels = [];
    lines = plan.map(({ col, from, to, single }) => {
      const count = single ? 1 : Math.max(1, Math.round((to - from) / 0.085 + Math.random() - 0.5));
      const own = Array.from({ length: count }, (): Pixel => {
        const el = document.createElement("div");
        el.style.cssText = `position:absolute;overflow:hidden;left:${(col / cols) * 100}%;width:calc(${100 / cols}% + 0.6px)`;
        box.appendChild(el);
        const weight = pick(WEIGHTS);
        return { el, col, y: 0, h: 0, weight, goal: weight, picture: false, src: "", ground: -1, due: null, start: 0, swap: null };
      });
      pixels.push(...own);
      return { from, to, pixels: own };
    });
    lay();
    const share = still && ready.length ? STOPS[1] : 0;
    for (const p of pixels) {
      p.picture = Math.random() < share;
      p.el.appendChild(faceFor(p));
    }
    stop = 0;
    phase = "hold";
    left = range(HOLD);
    if (still || arrived) return;
    // only the first time: a resize that redraws the digits doesn't replay it
    phase = "rise";
    clock = 0;
    for (const p of pixels) p.start = p.y * BY_HEIGHT + Math.random() * BY_CHANCE;
    rise();
  }

  let arrived = false;
  let phase: "rise" | "hold" | "burst" = "hold";
  let left = 0, clock = 0, length = 0, stop = 0;

  /** picks which pixels swap, and when, to bring the pictures to the next stop's share */
  function startBurst() {
    stop = (stop + 1) % STOPS.length;
    const target = ready.length ? Math.round(pixels.length * STOPS[stop]) : 0;
    const now = pixels.filter((p) => p.picture).length;
    const toPicture = target > now;
    phase = "burst";
    clock = 0;
    length = range(BURST);
    const changing = new Set(
      shuffled(pixels.filter((p) => p.picture !== toPicture)).slice(0, Math.abs(target - now)),
    );
    for (const p of pixels) {
      if (changing.has(p)) p.due = { at: Math.random() * length, picture: toPicture };
      else if (Math.random() < STRAY) p.due = { at: Math.random() * length, picture: p.picture };
    }
  }

  function step(dt: number) {
    if (phase === "rise") {
      clock += dt;
      if (rise()) {
        arrived = true;
        lay();
        phase = "hold";
        left = range(HOLD);
      }
      return;
    }
    if (phase === "hold") {
      left -= dt;
      if (left <= 0) startBurst();
      return;
    }
    clock += dt;
    let busy = false;
    for (const p of pixels) {
      if (p.due && clock >= p.due.at) {
        p.picture = p.due.picture;
        p.due = null;
        const face = faceFor(p);
        p.el.appendChild(face);
        const [dx, dy] = pick([[0, 1], [0, -1], [1, 0], [-1, 0]]);
        p.swap = { face, k: 0, dx, dy };
        p.goal = pick(WEIGHTS);
      }
      // the new face pushes the old one out, while the pixel itself stretches or squashes
      if (p.swap) {
        const { face, dx, dy } = p.swap;
        p.swap.k = Math.min(1, p.swap.k + dt / SWAP);
        const away = Math.pow(1 - p.swap.k, 3) * 100;
        face.style.transform = `translate(${dx * away}%, ${dy * away}%)`;
        const old = face.previousElementSibling as HTMLElement | null;
        if (old) old.style.transform = `translate(${-dx * (100 - away)}%, ${-dy * (100 - away)}%)`;
        if (p.swap.k === 1) {
          old?.remove();
          p.swap = null;
        }
      }
      p.weight += (p.goal - p.weight) * (1 - Math.exp(-7 * dt));
      if (Math.abs(p.goal - p.weight) < 0.004) p.weight = p.goal;
      if (p.due || p.swap || p.weight !== p.goal) busy = true;
    }
    lay();
    // a full stop: nothing moves until the next burst
    if (!busy) {
      phase = "hold";
      left = range(HOLD);
    }
  }

  let last = 0;
  function frame(now: number) {
    step(Math.min((now - last) / 1000, 0.05)); // a tab left in the background picks up where it was
    last = now;
    frameId = requestAnimationFrame(frame);
  }

  let resize: ResizeObserver | null = null;
  const settle = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
  // the letters are measured to fit, so the face has to be in first
  const font = document.fonts.load(`700 200px ${family}`).then(() => {}, () => {});
  void Promise.race([still ? Promise.all([font, ...loading]) : font, settle(1500)]).then(() => {
    if (dead) return;
    ctx.font = `700 200px ${family}`;
    build();
    resize = new ResizeObserver(build);
    resize.observe(box);
    if (still) return;
    last = performance.now();
    frameId = requestAnimationFrame(frame);
  });

  return () => {
    dead = true;
    cancelAnimationFrame(frameId);
    resize?.disconnect();
    box.textContent = "";
  };
}
