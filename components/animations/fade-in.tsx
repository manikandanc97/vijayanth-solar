"use client";

import { type ReactNode, useRef } from "react";
import { useLoaderReady } from "@/components/animations/animation-provider";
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
 * Replaces WOW.js `.fadeInUp` with GPU-composited `gsap.from()`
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
  const { isLoaderReady } = useLoaderReady();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;

      registerGsapPlugins();

      const startVars: gsap.TweenVars = { opacity: 0 };
      if (direction === "up") startVars.y = distance;
      if (direction === "down") startVars.y = -distance;
      if (direction === "left") startVars.x = distance;
      if (direction === "right") startVars.x = -distance;
      if (scale !== undefined) startVars.scale = scale;

      // Pre-stage immediate elements behind the initial loader so they never
      // flash static at opacity: 1 before animating in.
      if (immediate && !isLoaderReady) {
        gsap.set(el, startVars);
        return;
      }

      if (immediate) {
        const endVars: gsap.TweenVars = {
          opacity: 1,
          x: 0,
          y: 0,
          duration,
          delay,
          ease: MOTION_PRESETS.ease.out,
          force3D: true,
          clearProps: "transform,opacity",
        };
        if (scale !== undefined) endVars.scale = 1;

        gsap.fromTo(el, startVars, endVars);
        return;
      }

      gsap.from(el, {
        ...startVars,
        duration,
        delay,
        ease: MOTION_PRESETS.ease.out,
        force3D: true,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start,
          once: MOTION_PRESETS.trigger.once,
          toggleActions: MOTION_PRESETS.trigger.toggleActions,
        },
      });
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
        isLoaderReady,
        start,
      ],
    },
  );

  return (
    <div
      ref={ref}
      data-loader-stage={immediate ? "true" : undefined}
      className={cn(className)}
    >
      {children}
    </div>
  );
}
