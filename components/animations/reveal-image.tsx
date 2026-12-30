"use client";

import { type ReactNode, useRef } from "react";
import {
  gsap,
  prefersReducedMotion,
  registerGsapPlugins,
  useGSAP,
} from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

export interface RevealImageProps {
  children: ReactNode;
  direction?: "left" | "right" | "up";
  delay?: number;
  duration?: number;
  scale?: boolean;
  start?: string;
  className?: string;
  innerClassName?: string;
}

/**
 * Opposing horizontal curtain wipe + subtle scale reveal modeled directly after
 * Sunex's GSAP `.reveal` image transition.
 * - Stationary outer `overflow-hidden` wrapper prevents any horizontal overflow
 *   at narrow viewports (320px+) while the inner curtain slides smoothly.
 * - Uses `gsap.from()` so images stay visible without JS or if animation fails.
 * - GPU-composited (`transform` only) with zero layout shift.
 */
export function RevealImage({
  children,
  direction = "left",
  delay = 0,
  duration = MOTION_PRESETS.duration.image,
  scale = true,
  start = MOTION_PRESETS.trigger.start,
  className,
  innerClassName,
}: RevealImageProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const frame = frameRef.current;
      const curtain = curtainRef.current;
      const inner = innerRef.current;
      if (!frame || !curtain || !inner || prefersReducedMotion()) return;

      registerGsapPlugins();

      const curtainFrom: gsap.TweenVars =
        direction === "right"
          ? { xPercent: 100 }
          : direction === "up"
            ? { yPercent: 100 }
            : { xPercent: -100 };

      const innerFrom: gsap.TweenVars =
        direction === "right"
          ? { xPercent: -100 }
          : direction === "up"
            ? { yPercent: -100 }
            : { xPercent: 100 };

      if (scale) {
        innerFrom.scale = MOTION_PRESETS.scale.imageFrom;
      }

      const tl = gsap.timeline({
        delay,
        scrollTrigger: {
          trigger: frame,
          start,
          once: MOTION_PRESETS.trigger.once,
          toggleActions: MOTION_PRESETS.trigger.toggleActions,
        },
      });

      tl.from(curtain, {
        ...curtainFrom,
        duration,
        ease: MOTION_PRESETS.ease.image,
        clearProps: "transform",
      }).from(
        inner,
        {
          ...innerFrom,
          duration,
          ease: MOTION_PRESETS.ease.image,
          clearProps: "transform",
        },
        0,
      );
    },
    {
      scope: frameRef,
      dependencies: [direction, delay, duration, scale, start],
    },
  );

  return (
    <div ref={frameRef} className={cn("overflow-hidden", className)}>
      <div ref={curtainRef} className="relative h-full w-full overflow-hidden">
        <div
          ref={innerRef}
          className={cn("relative h-full w-full", innerClassName)}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
