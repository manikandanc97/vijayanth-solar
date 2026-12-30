"use client";

import { useEffect, useState } from "react";
import { useLoaderReady } from "@/components/animations/animation-provider";
import { WIND_TURBINE_GEOMETRY } from "@/components/icons/wind-turbine-icon";
import { prefersReducedMotion } from "@/lib/animations/gsap";
import { cn } from "@/lib/utils/cn";

type LoaderPhase = "loading" | "exiting" | "done";

const HERO_REVEAL_DELAY_MS = 140;
const SCROLL_UNLOCK_MS = 400;
const EXIT_TRANSITION_MS = 620;
const FONT_WAIT_CAP_MS = 900;
const MAX_WAIT_MS = 1400;

/**
 * Full-screen global Wind Turbine loading overlay shown on initial website entry only.
 * - Mounted once in `app/layout.tsx`, so client-side App Router navigation never replays it.
 * - Reuses `WIND_TURBINE_GEOMETRY` from `WindTurbineIcon` with rotating blades around
 *   a stationary cream tower and small coral hub accent.
 * - Uses effect-scoped flags (Strict-Mode safe) so remounts in dev never stall the overlay.
 * - Never blocks on below-the-fold assets: waits only for DOM readiness + webfonts
 *   (capped at 900ms) and two animation frames so the hero paints cleanly underneath.
 * - Starts fading the overlay FIRST, then calls `markLoaderReady()` 140ms into the exit
 *   so hero & header reveals glide visibly into view as the curtain lifts.
 * - Uses a continuous GPU-composited progress sweep (never freezes or jumps backward).
 * - Respects `prefers-reduced-motion: reduce` with a static simplified state.
 * - Never blocks visitors with JavaScript disabled (`<noscript>` hides the overlay).
 */
export function GlobalLoader() {
  const { markLoaderReady, unlockScroll } = useLoaderReady();
  const [phase, setPhase] = useState<LoaderPhase>("loading");

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("loader-scroll-lock");

    let cancelled = false;
    let started = false;
    let rafId1: number | null = null;
    let rafId2: number | null = null;
    let maxWaitTimerId: number | null = null;
    let heroTimerId: number | null = null;
    let unlockTimerId: number | null = null;
    let unmountTimerId: number | null = null;
    let fontTimerId: number | null = null;

    const releaseScroll = () => {
      html.classList.remove("loader-scroll-lock");
      unlockScroll();
    };

    const startExit = () => {
      if (cancelled || started) return;
      started = true;

      if (maxWaitTimerId !== null) {
        window.clearTimeout(maxWaitTimerId);
        maxWaitTimerId = null;
      }

      if (prefersReducedMotion()) {
        releaseScroll();
        markLoaderReady();
        setPhase("done");
        return;
      }

      // Let the browser settle the first paint beneath the overlay before lifting it.
      rafId1 = window.requestAnimationFrame(() => {
        if (cancelled) return;
        rafId2 = window.requestAnimationFrame(() => {
          if (cancelled) return;

          // Begin lifting the curtain FIRST so hero animations don't finish hidden behind it.
          setPhase("exiting");

          heroTimerId = window.setTimeout(() => {
            if (!cancelled) markLoaderReady();
          }, HERO_REVEAL_DELAY_MS);

          // Release scroll lock partway through the fade to prevent a frame-1 reflow jank.
          unlockTimerId = window.setTimeout(releaseScroll, SCROLL_UNLOCK_MS);

          unmountTimerId = window.setTimeout(() => {
            if (!cancelled) setPhase("done");
          }, EXIT_TRANSITION_MS);
        });
      });
    };

    const waitForFontsThenExit = () => {
      if (
        typeof document !== "undefined" &&
        document.fonts &&
        document.fonts.status !== "loaded" &&
        document.fonts.ready
      ) {
        fontTimerId = window.setTimeout(startExit, FONT_WAIT_CAP_MS);
        void document.fonts.ready.then(startExit);
      } else {
        startExit();
      }
    };

    if (
      document.readyState === "interactive" ||
      document.readyState === "complete"
    ) {
      waitForFontsThenExit();
    } else {
      document.addEventListener("DOMContentLoaded", waitForFontsThenExit, {
        once: true,
      });
      maxWaitTimerId = window.setTimeout(startExit, MAX_WAIT_MS);
    }

    return () => {
      cancelled = true;
      html.classList.remove("loader-scroll-lock");
      if (rafId1 !== null) window.cancelAnimationFrame(rafId1);
      if (rafId2 !== null) window.cancelAnimationFrame(rafId2);
      if (maxWaitTimerId !== null) window.clearTimeout(maxWaitTimerId);
      if (heroTimerId !== null) window.clearTimeout(heroTimerId);
      if (unlockTimerId !== null) window.clearTimeout(unlockTimerId);
      if (unmountTimerId !== null) window.clearTimeout(unmountTimerId);
      if (fontTimerId !== null) window.clearTimeout(fontTimerId);
      document.removeEventListener("DOMContentLoaded", waitForFontsThenExit);
    };
  }, [markLoaderReady, unlockScroll]);

  if (phase === "done") {
    return null;
  }

  const isExiting = phase === "exiting";

  return (
    <>
      <noscript>
        <style>
          {
            '.global-loader{display:none!important}[data-loader-ready="false"] [data-loader-stage="true"],[data-loader-ready="false"] [data-loader-stage-children="true"]>*{opacity:1!important}'
          }
        </style>
      </noscript>
      <div
        data-global-loader={phase}
        role="status"
        aria-live="polite"
        aria-busy={!isExiting}
        aria-label="Loading Vidhyan Cosmic Powers"
        className={cn(
          "global-loader global-loader-motion fixed inset-0 z-50 flex flex-col items-center justify-center bg-dark px-gutter text-cream select-none",
          isExiting ? "pointer-events-none opacity-0" : "opacity-100",
        )}
      >
        <div
          className={cn(
            "global-loader-content flex flex-col items-center gap-6",
            isExiting ? "global-loader-content-exit" : "",
          )}
        >
          {/* Custom Wind Turbine Loader Graphic (shared geometry with WindTurbineIcon) */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="h-24 w-24 text-cream sm:h-28 sm:w-28"
          >
            {/* Stationary single continuous tapered central tower */}
            <path
              d={WIND_TURBINE_GEOMETRY.tower}
              fill="currentColor"
              stroke="none"
            />

            {/* Smoothly rotating three-blade rotor anchored to the exact hub center */}
            <g className="turbine-blades-spin">
              {WIND_TURBINE_GEOMETRY.bladeAngles.map((angle) => (
                <path
                  key={angle}
                  d={WIND_TURBINE_GEOMETRY.blade}
                  fill="currentColor"
                  stroke="none"
                  transform={`rotate(${angle} ${WIND_TURBINE_GEOMETRY.hub.cx} ${WIND_TURBINE_GEOMETRY.hub.cy})`}
                />
              ))}
            </g>

            {/* Stationary central hub with coral brand accent */}
            <circle
              cx={WIND_TURBINE_GEOMETRY.hub.cx}
              cy={WIND_TURBINE_GEOMETRY.hub.cy}
              r={WIND_TURBINE_GEOMETRY.hub.r}
              className="fill-coral"
              stroke="none"
            />
          </svg>

          {/* Brand Wordmark & Tagline */}
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="font-display text-lg font-semibold tracking-widest text-cream uppercase sm:text-xl">
              COSMIC POWERS
            </p>
            <p className="text-eyebrow text-text-inverse-muted">
              POWERING TOMORROW
            </p>
          </div>

          {/* Minimal Progress Track with Coral Fill */}
          <div
            aria-hidden="true"
            className="h-0.5 w-44 overflow-hidden rounded-full bg-cream/15 sm:w-52"
          >
            <div
              className={cn(
                "global-loader-progress-bar h-full w-full rounded-full bg-coral",
                isExiting
                  ? "global-loader-progress-complete"
                  : "global-loader-progress-active",
              )}
            />
          </div>
        </div>
      </div>
    </>
  );
}
