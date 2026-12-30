"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  gsap,
  MOTION_ALLOWED_QUERY,
  registerGsapPlugins,
  ScrollTrigger,
} from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";

export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    registerGsapPlugins();

    const media = gsap.matchMedia();
    media.add(MOTION_ALLOWED_QUERY, () => {
      const lenis = new Lenis(MOTION_PRESETS.lenis);
      lenisRef.current = lenis;

      lenis.on("scroll", () => {
        if (lenis.isScrolling === "smooth") ScrollTrigger.update();
      });
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);

      const followAnchor = (event: MouseEvent) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          !(event.target instanceof Element)
        )
          return;

        const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
        if (
          !anchor ||
          (anchor.target && anchor.target !== "_self") ||
          anchor.hasAttribute("download")
        )
          return;

        const { origin, pathname, search, hash } = anchor;
        const current = window.location;
        if (
          origin !== current.origin ||
          pathname !== current.pathname ||
          search !== current.search ||
          !hash
        )
          return;

        if (hash === "#main-content") {
          lenis.reset();
          return;
        }

        let id: string;
        try {
          id = decodeURIComponent(hash.slice(1));
        } catch {
          return;
        }
        const destination = document.getElementById(id);
        if (!destination) return;

        event.preventDefault();
        if (current.hash !== hash) {
          window.history.pushState(null, "", hash);
        }
        lenis.scrollTo(destination, {
          onComplete: () => {
            if (event.detail !== 0 || !destination.isConnected) return;
            if (!destination.hasAttribute("tabindex")) {
              destination.tabIndex = -1;
              destination.addEventListener(
                "blur",
                () => {
                  destination.removeAttribute("tabindex");
                },
                { once: true },
              );
            }
            destination.focus({ preventScroll: true });
          },
        });
      };

      const resetScroll = () => lenis.reset();
      // Capture same-page fragments before Next Link schedules a router scroll.
      document.addEventListener("click", followAnchor, true);
      window.addEventListener("popstate", resetScroll);

      return () => {
        document.removeEventListener("click", followAnchor, true);
        window.removeEventListener("popstate", resetScroll);
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    });
    return () => media.revert();
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    lenisRef.current?.reset();
    lenisRef.current?.resize();
  }, [pathname]);

  return null;
}
