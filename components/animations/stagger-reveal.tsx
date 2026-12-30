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

export interface StaggerRevealProps {
  children: ReactNode;
  effect?: "fade-up" | "curtain-up";
  stagger?: number;
  distance?: number;
  delay?: number;
  duration?: number;
  selector?: string;
  immediate?: boolean;
  start?: string;
  className?: string;
}

/**
 * Staggered scroll-triggered entrance for card grids, feature lists, hero blocks,
 * accordion panels, and footer columns. Uses direct children by default (or an explicit `selector`).
 *
 * - `"fade-up"`: standard directional fade & lift (default).
 * - `"curtain-up"`: architectural bottom-to-top clip-path shutter + subtle lift & scale
 *   designed for tall showcase panels without interfering with CSS `flex-grow` transitions.
 */
export function StaggerReveal({
  children,
  effect = "fade-up",
  stagger = MOTION_PRESETS.stagger.card,
  distance = MOTION_PRESETS.distance.fade,
  delay = 0,
  duration = MOTION_PRESETS.duration.staggerItem,
  selector,
  immediate = false,
  start = MOTION_PRESETS.trigger.start,
  className,
}: StaggerRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container || prefersReducedMotion()) return;

      registerGsapPlugins();

      const targets = selector
        ? Array.from(container.querySelectorAll<HTMLElement>(selector))
        : (Array.from(container.children) as HTMLElement[]);

      if (targets.length === 0) return;

      const vars: gsap.TweenVars =
        effect === "curtain-up"
          ? {
              clipPath: "inset(100% 0% 0% 0%)",
              y: distance,
              scale: 0.985,
              opacity: 0.5,
              duration,
              delay,
              stagger,
              ease: MOTION_PRESETS.ease.out,
              clearProps: "clipPath,transform,opacity",
            }
          : {
              opacity: 0,
              y: distance,
              duration,
              delay,
              stagger,
              ease: MOTION_PRESETS.ease.out,
              clearProps: "transform,opacity",
            };

      if (!immediate) {
        vars.scrollTrigger = {
          trigger: container,
          start,
          once: MOTION_PRESETS.trigger.once,
          toggleActions: MOTION_PRESETS.trigger.toggleActions,
        };
      }

      gsap.from(targets, vars);
    },
    {
      scope: containerRef,
      dependencies: [
        effect,
        stagger,
        distance,
        delay,
        duration,
        selector,
        immediate,
        start,
      ],
    },
  );

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}
