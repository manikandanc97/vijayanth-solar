"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  gsap,
  prefersReducedMotion,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

const SCROLL_THRESHOLD = 24;

interface HeaderShellProps {
  children: ReactNode;
}

/**
 * Scroll-reactive shell for the global header.
 * Floats cleanly over the hero at the top of the page, then smoothly docks
 * edge-to-edge at top: 0 once the user scrolls past the threshold.
 * Initial subtle entrance animates the inner bar so it never conflicts with
 * the scroll-docking transform transition on `<header>`.
 */
export function HeaderShell({ children }: HeaderShellProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateScrollState = () => {
      const next = window.scrollY > SCROLL_THRESHOLD;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
    };
  }, []);

  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar || prefersReducedMotion()) return;

      registerGsapPlugins();

      const inner = bar.querySelector<HTMLElement>("[data-header-inner]");
      const items = inner
        ? Array.from(
            inner.querySelectorAll<HTMLElement>(
              ":scope > a, :scope nav > ul > li, :scope > div:last-child",
            ),
          )
        : [];

      const tl = gsap.timeline();

      tl.from(bar, {
        y: -18,
        duration: MOTION_PRESETS.duration.header,
        ease: MOTION_PRESETS.ease.out,
        clearProps: "transform",
      });

      if (items.length > 0) {
        tl.from(
          items,
          {
            y: -8,
            opacity: 0,
            duration: 0.65,
            stagger: 0.055,
            ease: MOTION_PRESETS.ease.out,
            clearProps: "transform,opacity",
          },
          0.2,
        );
      }
    },
    { scope: barRef },
  );

  return (
    <header
      data-scrolled={isScrolled ? "true" : "false"}
      className={cn(
        "header-shell-motion pointer-events-none fixed inset-x-0 top-0 z-40",
        isScrolled
          ? "translate-y-0 px-0"
          : "translate-y-4 px-4 md:translate-y-6 md:px-gutter lg:translate-y-8",
      )}
    >
      <div
        ref={barRef}
        className={cn(
          "header-bar-motion pointer-events-auto mx-auto w-full border",
          isScrolled
            ? "max-w-full rounded-none border-transparent border-b-subtle bg-cream/95 shadow-card backdrop-blur-md"
            : "max-w-site rounded-xl border-subtle bg-cream shadow-floating",
        )}
      >
        <div
          data-header-inner="true"
          className={cn(
            "header-inner-motion mx-auto flex w-full max-w-site items-center justify-between gap-4 px-4 sm:px-6",
            isScrolled ? "h-16 lg:h-17" : "h-17 lg:h-header",
          )}
        >
          {children}
        </div>
      </div>
    </header>
  );
}
