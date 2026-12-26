"use client";

import { useEffect, useRef } from "react";
import { mountPixels } from "@/lib/pixels";
import s from "./PixelError.module.css";

/** the 404 itself; lib/pixels.ts builds and moves it */
export default function PixelError({ pictures }: { pictures: string[] }) {
  const digits = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!digits.current) return;
    return mountPixels(digits.current, pictures);
  }, [pictures]);

  return (
    <div className={s.area} aria-hidden="true">
      <div ref={digits} className={s.digits} />
    </div>
  );
}
