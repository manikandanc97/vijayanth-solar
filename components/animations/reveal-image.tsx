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
 * Sunex-matched opposing horizontal curtain reveal (`.reveal`).
 * - Stationary outer frame preserves exact positioning, rounded corners, and rings (`ring-4`).
 * - Curtain wrapper slides from `xPercent: -100` (or `+100` / `yPercent: 100`) while the
 *   inner media simultaneously slides from the opposite `xPercent: +100` (`power2.out`, `1.0s`).
 * - Uses `gsap.from()` so images stay visible without JS or under `prefers-reduced-motion: reduce`.
 * - Composited cleanly with GPU `transform` and zero layout shift (CLS = 0).
 */
export function RevealImage({
  children,
  direction = "left",
  delay = 0,
  duration = MOTION_PRESETS.duration.image,
  scale = false,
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

      const isUp = direction === "up";
      const curtainFrom: gsap.TweenVars = isUp
        ? { yPercent: 100 }
        : { xPercent: direction === "right" ? 100 : -100 };
      const innerFrom: gsap.TweenVars = isUp
        ? { yPercent: -100, scale: scale ? 1.04 : 1 }
        : {
            xPercent: direction === "right" ? -100 : 100,
            scale: scale ? 1.04 : 1,
          };

      const tl = gsap.timeline({
        delay,
        scrollTrigger: {
          trigger: frame,
          start,
          once: MOTION_PRESETS.trigger.once,
          toggleActions: MOTION_PRESETS.trigger.toggleActions,
        },
        onComplete: () => {
          gsap.set([curtain, inner], { clearProps: "willChange,transform" });
        },
      });

      gsap.set([curtain, inner], { willChange: "transform" });
      tl.from(curtain, {
        ...curtainFrom,
        duration,
        ease: MOTION_PRESETS.ease.image,
        force3D: true,
        clearProps: "transform",
      }).from(
        inner,
        {
          ...innerFrom,
          duration,
          ease: MOTION_PRESETS.ease.image,
          force3D: true,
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
