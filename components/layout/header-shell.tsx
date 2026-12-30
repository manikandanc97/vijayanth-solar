"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLoaderReady } from "@/components/animations/animation-provider";
import {
  gsap,
  prefersReducedMotion,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

type HeaderScrollState = "top" | "docked" | "exiting";

const HERO_DOCK_RATIO = 0.55;
const DOCK_EXIT_BUFFER_PX = 36;
const TOP_INSTANT_RETURN_PX = 160;
const EXIT_ANIMATION_MS = 440;

function getDockThreshold(): number {
  const hero = document.getElementById("home");
  const heroHeight = hero
    ? hero.getBoundingClientRect().height
    : window.innerHeight;

  return Math.round(Math.max(heroHeight * HERO_DOCK_RATIO, 280));
}

interface HeaderShellProps {
  children: ReactNode;
  hasTopBar?: boolean;
}

/**
 * Scroll-reactive shell for the global header.
 * - `top`: Uses `absolute` positioning so the floating rounded navbar scrolls
 *   away naturally 1:1 with the hero section (zero hard jump or snap).
 * - `docked`: Once scrolled past half of the hero section (`~55%`), switches to
 *   a full-width frosted `fixed` bar and glides smoothly down from above.
 * - `exiting`: When scrolling back above the threshold, glides smoothly back up
 *   before seamlessly returning to its resting hero position.
 */
export function HeaderShell({ children, hasTopBar = false }: HeaderShellProps) {
  const [headerState, setHeaderState] = useState<HeaderScrollState>("top");
  const headerStateRef = useRef<HeaderScrollState>("top");
  const exitTimerRef = useRef<number | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const { isLoaderReady } = useLoaderReady();

  useEffect(() => {
    const clearExitTimer = () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };

    const commitState = (next: HeaderScrollState) => {
      if (headerStateRef.current === next) return;
      headerStateRef.current = next;
      setHeaderState(next);
    };

    const updateScrollState = () => {
      const y = window.scrollY;
      const dockAt = getDockThreshold();
      const current = headerStateRef.current;

      if (current === "top") {
        if (y >= dockAt) {
          clearExitTimer();
          commitState("docked");
        }
      } else if (current === "docked") {
        if (y <= TOP_INSTANT_RETURN_PX) {
          clearExitTimer();
          commitState("top");
        } else if (y < dockAt - DOCK_EXIT_BUFFER_PX) {
          if (prefersReducedMotion()) {
            commitState("top");
          } else {
            commitState("exiting");
            clearExitTimer();
            exitTimerRef.current = window.setTimeout(() => {
              exitTimerRef.current = null;
              if (headerStateRef.current === "exiting") {
                commitState("top");
              }
            }, EXIT_ANIMATION_MS);
          }
        }
      } else if (current === "exiting") {
        if (y >= dockAt) {
          clearExitTimer();
          commitState("docked");
        } else if (y <= TOP_INSTANT_RETURN_PX) {
          clearExitTimer();
          commitState("top");
        }
      }
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    return () => {
      clearExitTimer();
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar || prefersReducedMotion()) return;
      // Skip the hero entrance if the visitor refreshed while already scrolled down.
      if (window.scrollY >= getDockThreshold()) return;

      registerGsapPlugins();

      const inner = bar.querySelector<HTMLElement>("[data-header-inner]");
      const items = inner
        ? Array.from(
            inner.querySelectorAll<HTMLElement>(
              ":scope > a, :scope nav > ul > li, :scope > div:last-child",
            ),
          )
        : [];

      // Pre-stage behind the initial loader so the bar never sits static before animating.
      if (!isLoaderReady) {
        gsap.set(bar, { y: -18, opacity: 0 });
        if (items.length > 0) {
          gsap.set(items, { y: -8, opacity: 0 });
        }
        return;
      }

      const tl = gsap.timeline();

      tl.fromTo(
        bar,
        { y: -18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: MOTION_PRESETS.duration.header,
          ease: MOTION_PRESETS.ease.out,
          clearProps: "transform,opacity",
        },
      );

      if (items.length > 0) {
        tl.fromTo(
          items,
          { y: -8, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.055,
            ease: MOTION_PRESETS.ease.out,
            clearProps: "transform,opacity",
          },
          0.16,
        );
      }
    },
    { scope: barRef, dependencies: [isLoaderReady] },
  );

  const isDocked = headerState === "docked";
  const isExiting = headerState === "exiting";
  const isFixedBar = isDocked || isExiting;

  return (
    <header
      data-scrolled={isDocked ? "true" : "false"}
      data-header-state={headerState}
      className={cn(
        "pointer-events-none inset-x-0 top-0 z-40",
        isFixedBar
          ? cn(
              "fixed px-0",
              isDocked ? "header-dock-enter" : "header-dock-exit",
            )
          : hasTopBar
            ? "absolute translate-y-4 px-4 md:translate-y-6 md:px-gutter lg:translate-y-12"
            : "absolute translate-y-4 px-4 md:translate-y-6 md:px-gutter lg:translate-y-8",
      )}
    >
      <div
        ref={barRef}
        data-loader-stage="true"
        className={cn(
          "mx-auto w-full border",
          isExiting ? "pointer-events-none" : "pointer-events-auto",
          isFixedBar
            ? "max-w-full rounded-none border-transparent border-b-subtle bg-cream/95 shadow-card backdrop-blur-md"
            : "max-w-site rounded-xl border-subtle bg-cream shadow-floating",
        )}
      >
        <div
          data-header-inner="true"
          className={cn(
            "mx-auto flex w-full max-w-site items-center justify-between gap-4 px-4 sm:px-6",
            isFixedBar ? "h-16 lg:h-17" : "h-17 lg:h-header",
          )}
        >
          {children}
        </div>
      </div>
    </header>
  );
}
