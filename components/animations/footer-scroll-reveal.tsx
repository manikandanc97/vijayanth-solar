"use client";

import { type ReactNode, useRef } from "react";
import {
  gsap,
  prefersReducedMotion,
  registerGsapPlugins,
  type ScrollTrigger,
  useGSAP,
} from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

export interface FooterScrollRevealProps {
  children: ReactNode;
  className?: string;
}

/**
 * Scroll-scrubbed choreography for the stationary curtain-reveal footer.
 *
 * On desktop (`lg:`), the `<footer>` stays pinned (`lg:sticky lg:bottom-0 lg:z-0`)
 * while `<main>` lifts away like a curtain. Inner typography, solar grid depth,
 * monumental watermark, divider line, and bottom bar scrub tightly against scroll
 * progress so every element settles crisply well before the bottom pixel.
 *
 * Respects `prefers-reduced-motion` and keeps all content visible if JS is disabled.
 */
export function FooterScrollReveal({
  children,
  className,
}: FooterScrollRevealProps) {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const scope = scopeRef.current;
      if (!scope || prefersReducedMotion()) return;

      registerGsapPlugins();

      const footerEl = scope.closest("footer");
      if (!footerEl) return;

      const mainEl = document.querySelector("main");
      const preset = MOTION_PRESETS.footerReveal;

      const bgLayers =
        footerEl.querySelectorAll<HTMLElement>("[data-footer-bg]");
      const brandCol = scope.querySelector<HTMLElement>(
        '[data-footer-col="brand"]',
      );
      const orbitMark = scope.querySelector<HTMLElement>("[data-footer-orbit]");
      const navCols = Array.from(
        scope.querySelectorAll<HTMLElement>(
          '[data-footer-col="explore"], [data-footer-col="businesses"], [data-footer-col="contact"]',
        ),
      );
      const watermark = scope.querySelector<HTMLElement>(
        "[data-footer-watermark]",
      );
      const divider = scope.querySelector<HTMLElement>("[data-footer-divider]");
      const bottomBar = scope.querySelector<HTMLElement>(
        "[data-footer-bottom]",
      );

      const buildTimeline = (scrollTrigger: ScrollTrigger.Vars) => {
        const tl = gsap.timeline({ scrollTrigger });

        if (bgLayers.length > 0) {
          tl.fromTo(
            bgLayers,
            {
              scale: preset.bgScaleFrom,
              opacity: preset.bgOpacityFrom,
            },
            {
              scale: 1,
              opacity: 1,
              ease: "none",
              duration: 0.5,
            },
            0,
          );
        }

        if (brandCol) {
          tl.fromTo(
            brandCol,
            { y: preset.brandY, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              ease: "power2.out",
              duration: 0.48,
            },
            0.02,
          );
        }

        if (orbitMark) {
          tl.fromTo(
            orbitMark,
            { x: preset.orbitX, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              ease: "power2.out",
              duration: 0.42,
            },
            0.12,
          );
        }

        navCols.forEach((col, index) => {
          const offset = 0.08 + index * 0.06;
          tl.fromTo(
            col,
            {
              y: preset.colBaseY + index * preset.colStepY,
              opacity: 0.25,
            },
            {
              y: 0,
              opacity: 1,
              ease: "power2.out",
              duration: 0.48,
            },
            offset,
          );

          const innerItems = col.querySelectorAll<HTMLElement>("li");
          if (innerItems.length > 0) {
            tl.fromTo(
              innerItems,
              { y: preset.itemY },
              {
                y: 0,
                ease: "power2.out",
                stagger: 0.025,
                duration: 0.3,
              },
              offset + 0.04,
            );
          }
        });

        if (watermark) {
          tl.fromTo(
            watermark,
            {
              y: preset.watermarkY,
              scale: preset.watermarkScaleFrom,
              opacity: 0.3,
            },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              ease: "power1.out",
              duration: 0.56,
            },
            0.16,
          );
        }

        if (divider) {
          tl.fromTo(
            divider,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "power2.out",
              duration: 0.36,
            },
            0.38,
          );
        }

        if (bottomBar) {
          tl.fromTo(
            bottomBar,
            { y: preset.bottomY, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: "power2.out",
              duration: 0.32,
            },
            0.5,
          );
        }

        // Pad timeline subtly to 1.0 so the bottom bar completes cleanly at ~82%
        // of scroll range and never gets stuck partially faded on fractional pixels.
        tl.to({}, { duration: 0.18 }, 0.82);

        return tl;
      };

      const mm = gsap.matchMedia();

      // Desktop: stationary sticky footer revealed underneath <main>
      mm.add("(min-width: 1024px)", () => {
        const triggerTarget = mainEl ?? footerEl;
        buildTimeline({
          trigger: triggerTarget,
          start: "bottom bottom",
          end: () =>
            `+=${Math.max(footerEl.offsetHeight, preset.minScrollDistance)}`,
          scrub: preset.scrubDesktop,
          invalidateOnRefresh: true,
        });
      });

      // Mobile / Tablet: normal flow footer with smooth scrubbed entrance
      mm.add("(max-width: 1023px)", () => {
        buildTimeline({
          trigger: footerEl,
          start: "top 95%",
          end: "bottom bottom",
          scrub: preset.scrubMobile,
          invalidateOnRefresh: true,
        });
      });

      return () => {
        mm.revert();
      };
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} className={cn("relative z-10 w-full", className)}>
      {children}
    </div>
  );
}
