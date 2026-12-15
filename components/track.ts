"use client";

import { track as vercelTrack } from "@vercel/analytics";

/** Conversion events show up in Vercel Analytics → Events. */
export function track(name: string, props?: Record<string, string>) {
  try {
    vercelTrack(name, props);
  } catch {
    /* analytics is best-effort */
  }
}
