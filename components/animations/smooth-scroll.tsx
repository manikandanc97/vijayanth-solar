"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  gsap,
  prefersReducedMotion,
  registerGsapPlugins,
  ScrollTrigger,
} from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";

/**
 * Lenis smooth scrolling synchronized with GSAP's single ticker loop.
 * - Keeps native touch scrolling on mobile (`syncTouch: false`).
 * - Disables itself automatically under `prefers-reduced-motion: reduce`.
 * - Handles same-page anchor links cleanly with sticky-header offset.
 * - Cleans up listeners, ticker callback, and Lenis instance on unmount/Strict Mode.
 */
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    registerGsapPlugins();

    if (prefersReducedMotion()) {
      return;
    }

    const lenis = new Lenis({
      lerp: MOTION_PRESETS.lenis.lerp,
      wheelMultiplier: MOTION_PRESETS.lenis.wheelMultiplier,
      touchMultiplier: MOTION_PRESETS.lenis.touchMultiplier,
      smoothWheel: MOTION_PRESETS.lenis.smoothWheel,
      syncTouch: MOTION_PRESETS.lenis.syncTouch,
      autoRaf: MOTION_PRESETS.lenis.autoRaf,
      respectReducedMotion: MOTION_PRESETS.lenis.respectReducedMotion,
    });

    lenisRef.current = lenis;
    document.documentElement.classList.add("lenis-active");

    const onScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;

      const isSamePageHash = rawHref.startsWith("#") && rawHref.length > 1;
      const isRootHashOnHome =
        rawHref.startsWith("/#") && window.location.pathname === "/";

      if (!isSamePageHash && !isRootHashOnHome) return;

      const hash = isSamePageHash ? rawHref : rawHref.slice(1);
      const destination = document.querySelector<HTMLElement>(hash);
      if (!destination) return;

      event.preventDefault();
      lenis.scrollTo(destination, {
        offset: MOTION_PRESETS.lenis.anchorOffset,
        duration: 1.0,
      });

      if (window.location.hash !== hash) {
        window.history.pushState(null, "", hash);
      }
    };

    document.addEventListener("click", onDocumentClick);

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      if (mediaQuery.matches) {
        lenis.stop();
        document.documentElement.classList.remove("lenis-active");
      } else {
        lenis.start();
        document.documentElement.classList.add("lenis-active");
      }
    };
    mediaQuery.addEventListener("change", onMotionChange);

    return () => {
      mediaQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("click", onDocumentClick);
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove("lenis-active");
    };
  }, []);

  // Reset Lenis & refresh ScrollTrigger measurements on route change
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      if (!window.location.hash) {
        lenisRef.current?.resize();
      }
      ScrollTrigger.refresh();
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  return null;
}
