"use client";

import { type ReactNode, useRef } from "react";
import { useLoaderReady } from "@/components/animations/animation-provider";
import { gsap, ScrollTrigger, useMotion } from "@/lib/animations/gsap";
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
 * - `"fade-up"`: crisp directional fade & lift (default).
 * - `"curtain-up"`: bottom-to-top clip-path with a subtle lift for showcase panels.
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
  start = MOTION_PRESETS.trigger.contentStart,
  className,
}: StaggerRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isLoaderReady } = useLoaderReady();
  const canPlay = !immediate || isLoaderReady;

  useMotion(
    (context, revealed) => {
      const container = containerRef.current;
      if (!container || !canPlay) return;

      const targets = (
        selector
          ? Array.from(container.querySelectorAll<HTMLElement>(selector))
          : Array.from(container.children)
      ).filter((target) => !revealed.has(target));

      if (targets.length === 0) return;

      const isCurtain = effect === "curtain-up";
      const stage: gsap.TweenVars = isCurtain
        ? { clipPath: "inset(100% 0% 0% 0%)" }
        : { opacity: 0 };

      const reveal = (items: Element[]) => {
        items.forEach((item) => revealed.add(item));
        gsap.from(items, {
          ...stage,
          y: distance,
          duration,
          delay,
          stagger,
          ease: isCurtain
            ? MOTION_PRESETS.ease.image
            : MOTION_PRESETS.ease.reveal,
          clearProps: isCurtain ? "clipPath,transform" : "transform,opacity",
        });
      };

      if (immediate) {
        reveal(targets);
        return;
      }

      const stages = new Map(
        targets.map((target) => [target, gsap.set(target, stage)]),
      );
      const revealBatch = context.add("revealBatch", (items: Element[]) => {
        const visible = items.filter((item) => {
          stages.get(item)?.revert();
          stages.delete(item);
          revealed.add(item);
          return item.getBoundingClientRect().bottom > 0;
        });
        if (visible.length) reveal(visible);
      });

      ScrollTrigger.batch(targets, {
        start,
        once: MOTION_PRESETS.trigger.once,
        onEnter: (items) => revealBatch(items),
      });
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
        canPlay,
        start,
      ],
    },
  );

  return (
    <div
      ref={containerRef}
      data-loader-stage-children={immediate ? "true" : undefined}
      className={cn(className)}
    >
      {children}
    </div>
  );
}
