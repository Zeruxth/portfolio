"use client";

import { useEffect, type RefObject } from "react";

/** this far above and below the view, pictures and videos start loading */
const MARGIN = "1200px 0px";

/**
 * Loads a page's lazy pictures, videos and frames well before they scroll into
 * view, so nothing pops in. The browser's own lazy loading only looks ahead when
 * the page itself scrolls, and on a desktop these pages scroll inside a box.
 */
export function useNearby(box: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // below the desktop layout the box doesn't scroll, the page does
    const root = getComputedStyle(el).overflowY === "visible" ? null : el;
    const io = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          io.unobserve(target);
          if (target instanceof HTMLVideoElement) target.preload = "metadata";
          else target.setAttribute("loading", "eager");
        }
      },
      { root, rootMargin: MARGIN },
    );
    el.querySelectorAll("[loading='lazy'], video[preload='none']").forEach((m) => io.observe(m));
    return () => io.disconnect();
  }, [box]);
}
