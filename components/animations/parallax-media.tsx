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
  driftPercent?: number;
  className?: string;
}

/**
 * Subtle cinematic entrance settle + scroll-linked parallax wrapper for
 * full-bleed hero and page banners.
 * - Initial paint remains at full opacity for immediate LCP.
 * - Scroll-scrubbed drift runs only at tablet/desktop widths (`>= 768px`)
 *   to preserve effortless mobile touch scrolling.
 * - Fully disabled under `prefers-reduced-motion: reduce`.
 */
export function ParallaxMedia({
  children,
  settleOnMount = true,
  driftPercent = 10,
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
        gsap.to(media, {
          yPercent: driftPercent,
          ease: "none",
          scrollTrigger: {
            trigger: outer,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      return () => {
        mm.revert();
      };
    },
    { scope: outerRef, dependencies: [settleOnMount, driftPercent] },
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
        className="relative h-full w-full will-change-transform"
      >
        {children}
      </div>
    </div>
  );
}
