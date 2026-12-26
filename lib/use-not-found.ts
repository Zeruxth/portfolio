"use client";

import { useSelectedLayoutSegment } from "next/navigation";

/**
 * True on the 404. The address can't say so (it is whatever was typed), but the
 * root layout's own segment can, in the exported 404.html and in the browser alike.
 * Only means anything in components the root layout renders.
 */
export function useNotFound(): boolean {
  return useSelectedLayoutSegment() === "/_not-found";
}
