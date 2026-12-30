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

export interface FadeInProps {
  children: ReactNode;
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
  delay?: number;
  duration?: number;
  scale?: number;
  immediate?: boolean;
  start?: string;
  className?: string;
}

/**
 * Reusable directional fade entrance using GSAP ScrollTrigger.
 * Replaces Sunex's WOW.js `.fadeInUp` with GPU-composited `gsap.from()`
 * so content stays visible without JavaScript.
 */
export function FadeIn({
  children,
  direction = "up",
  distance = MOTION_PRESETS.distance.fade,
  delay = 0,
  duration = MOTION_PRESETS.duration.fade,
  scale,
  immediate = false,
  start = MOTION_PRESETS.trigger.start,
  className,
}: FadeInProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;

      registerGsapPlugins();

      const fromVars: gsap.TweenVars = {
        opacity: 0,
        duration,
        delay,
        ease: MOTION_PRESETS.ease.out,
        clearProps: "transform,opacity",
      };

      if (direction === "up") fromVars.y = distance;
      if (direction === "down") fromVars.y = -distance;
      if (direction === "left") fromVars.x = distance;
      if (direction === "right") fromVars.x = -distance;
      if (scale !== undefined) fromVars.scale = scale;

      if (!immediate) {
        fromVars.scrollTrigger = {
          trigger: el,
          start,
          once: MOTION_PRESETS.trigger.once,
          toggleActions: MOTION_PRESETS.trigger.toggleActions,
        };
      }

      gsap.from(el, fromVars);
    },
    {
      scope: ref,
      dependencies: [
        direction,
        distance,
        delay,
        duration,
        scale,
        immediate,
        start,
      ],
    },
  );

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}
