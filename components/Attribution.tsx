"use client";

import { useEffect } from "react";
import { captureAttribution } from "./leadClient";

export function Attribution() {
  useEffect(() => captureAttribution(), []);
  return null;
}
