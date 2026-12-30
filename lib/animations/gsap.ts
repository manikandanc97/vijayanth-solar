"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

let pluginsRegistered = false;

/**
 * Idempotently registers GSAP plugins once on the client runtime.
 */
export function registerGsapPlugins() {
  if (typeof window === "undefined" || pluginsRegistered) {
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  pluginsRegistered = true;
}

/**
 * Returns true when the user has requested reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
