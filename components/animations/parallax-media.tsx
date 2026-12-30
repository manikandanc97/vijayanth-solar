"use client";

import { type ReactNode, useRef } from "react";
import {
  gsap,
  prefersReducedMotion,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/animations/gsap";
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
 * - Pairs with `.parallax-media-layer` (`top: -45%; height: 145%` on `>= 768px`)
 *   so the image never exposes a top or bottom gap while lagging behind scroll.
 * - Initial paint remains at full opacity for immediate LCP.
 * - Scroll-scrubbed parallax runs at tablet/desktop widths (`>= 768px`)
 *   to preserve native mobile touch scrolling.
 * - Fully disabled under `prefers-reduced-motion: reduce`.
 */
export function ParallaxMedia({
  children,
  settleOnMount = false,
  lagRatio = 0.45,
  className,
}: ParallaxMediaProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const outer = outerRef.current;
      const media = mediaRef.current;
      if (!outer || !media || prefersReducedMotion()) return;

      registerGsapPlugins();

      if (settleOnMount) {
        gsap.from(media, {
          scale: 1.07,
          duration: 1.8,
          ease: "power2.out",
          clearProps: "scale",
        });
      }

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.set(media, { willChange: "transform" });
        gsap.fromTo(
          media,
          { y: 0 },
          {
            y: () => outer.offsetHeight * lagRatio,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: outer,
              start: "top top",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );

        return () => {
          gsap.set(media, { clearProps: "willChange,transform" });
        };
      });

      return () => {
        mm.revert();
      };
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
