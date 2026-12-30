"use client";

import { type ReactNode, useRef } from "react";
import { gsap, useMotion } from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

export interface ParallaxMediaProps {
  children: ReactNode;
  settleOnMount?: boolean;
  lagRatio?: number;
  className?: string;
}

/**
 * Jarallax-style vertical scroll parallax wrapper for full-bleed hero banners
 * matching the Solor reference (`translate3d` upward lag, no scale/opacity fade).
 *
 * - Pairs with `.parallax-media-layer` (`top: -45%; height: 145%` at desktop widths)
 *   so the image never exposes a top or bottom gap while lagging behind scroll.
 * - Initial paint remains at full opacity for immediate LCP.
 * - Scroll-scrubbed parallax runs at desktop widths only
 *   to preserve native mobile touch scrolling.
 * - Fully disabled under `prefers-reduced-motion: reduce`.
 */
export function ParallaxMedia({
  children,
  settleOnMount = false,
  lagRatio = MOTION_PRESETS.parallax.lagRatio,
  className,
}: ParallaxMediaProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);

  useMotion(
    () => {
      const outer = outerRef.current;
      const media = mediaRef.current;
      if (!outer || !media) return;

      if (settleOnMount) {
        gsap.from(media, {
          scale: MOTION_PRESETS.parallax.scaleFrom,
          duration: MOTION_PRESETS.parallax.duration,
          ease: MOTION_PRESETS.ease.out,
        });
      }

      const mm = gsap.matchMedia();
      mm.add(MOTION_PRESETS.desktopQuery, () => {
        gsap.to(media, {
          y: () => outer.offsetHeight * lagRatio,
          ease: "none",
          scrollTrigger: {
            trigger: outer,
            start: "top top",
            end: "bottom top",
            scrub: MOTION_PRESETS.parallax.scrub,
            invalidateOnRefresh: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: outerRef, dependencies: [settleOnMount, lagRatio] },
  );

  return (
    <div
      ref={outerRef}
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
    >
      <div
        ref={mediaRef}
        className="parallax-media-layer absolute inset-x-0 w-full"
      >
        {children}
      </div>
    </div>
  );
}
