"use client";

import { type ReactNode, useRef } from "react";
import { useLoaderReady } from "@/components/animations/animation-provider";
import { gsap, useMotion } from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

export interface FadeInProps {
  children: ReactNode;
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
  delay?: number;
  duration?: number;
  scale?: number;
  animateOpacity?: boolean;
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
  animateOpacity = true,
  immediate = false,
  start = MOTION_PRESETS.trigger.contentStart,
  className,
}: FadeInProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { isLoaderReady } = useLoaderReady();
  const canPlay = !immediate || isLoaderReady;

  useMotion(
    (_, revealed) => {
      const el = ref.current;
      if (!el || !canPlay || revealed.has(el)) return;

      const startVars: gsap.TweenVars = animateOpacity ? { opacity: 0 } : {};
      if (direction === "up") startVars.y = distance;
      if (direction === "down") startVars.y = -distance;
      if (direction === "left") startVars.x = distance;
      if (direction === "right") startVars.x = -distance;
      if (scale !== undefined) startVars.scale = scale;

      gsap.from(el, {
        ...startVars,
        duration,
        delay,
        ease: MOTION_PRESETS.ease.reveal,
        clearProps: "transform,opacity",
        onStart: () => {
          revealed.add(el);
        },
        scrollTrigger: immediate
          ? undefined
          : {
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
        animateOpacity,
        immediate,
        canPlay,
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
