"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

let pluginsRegistered = false;

export const MOTION_ALLOWED_QUERY = "(prefers-reduced-motion: no-preference)";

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

export function useMotion(
  animate: (
    context: gsap.Context,
    revealed: WeakSet<Element>,
  ) => void | (() => void),
  {
    scope,
    dependencies,
  }: { scope: { current: Element | null }; dependencies?: unknown[] },
) {
  useGSAP(
    () => {
      registerGsapPlugins();
      const media = gsap.matchMedia();
      // Preserve one-shot reveals when the system motion setting changes.
      const revealed = new WeakSet<Element>();
      media.add(
        MOTION_ALLOWED_QUERY,
        (context) => animate(context, revealed),
        scope.current ?? undefined,
      );
      return () => media.revert();
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}

export { gsap, ScrollTrigger, SplitText };
