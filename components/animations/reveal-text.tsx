"use client";

import { type ReactNode, useRef } from "react";
import {
  gsap,
  prefersReducedMotion,
  registerGsapPlugins,
  SplitText,
  useGSAP,
} from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

export interface RevealTextProps {
  children: ReactNode;
  /**
   * - `"hero"`: Sunex `.text-anime-style-3` — char-by-char `x: 50`, `opacity: 0`, `back.out(1.7)`, `stagger: 0.02`.
   * - `"heading"`: Sunex `.text-anime-style-2` — char-by-char `x: 20`, `autoAlpha: 0`, `power2.out`, `stagger: 0.03`.
   * - `"words"`: Sunex `.text-anime-style-1` — word-by-word `x: 20`, `autoAlpha: 0`, `power2.out`, `stagger: 0.05`.
   */
  variant?: "hero" | "heading" | "words";
  delay?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}

/**
 * Sunex-accurate SplitText character & word reveal animation.
 * - Gated on `document.fonts.ready` to preserve exact line wrapping.
 * - Preserves two-tone accent `<span>` colors inside `SectionHeading`.
 * - Reverts SplitText DOM wrappers after the one-shot reveal completes.
 * - Stays fully visible without JS or under `prefers-reduced-motion: reduce`.
 */
export function RevealText({
  children,
  variant = "heading",
  delay,
  duration,
  immediate = false,
  className,
}: RevealTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container || prefersReducedMotion()) return;

      registerGsapPlugins();

      const target =
        container.querySelector<HTMLElement>("h1, h2, h3, h4, p") ?? container;

      let split: SplitText | null = null;
      let tween: gsap.core.Tween | null = null;
      let cancelled = false;

      const initSplit = () => {
        if (cancelled || !containerRef.current) return;

        if (variant === "hero") {
          // Matches Sunex `.text-anime-style-3`
          gsap.set(target, {
            perspective: MOTION_PRESETS.textAnime.heroPerspective,
          });
          split = SplitText.create(target, {
            type: "lines,words,chars",
            linesClass: "split-line",
            aria: "auto",
          });

          gsap.set(split.chars, {
            opacity: 0,
            x: MOTION_PRESETS.textAnime.heroX,
          });

          tween = gsap.to(split.chars, {
            x: 0,
            y: 0,
            rotateX: 0,
            opacity: 1,
            duration: duration ?? MOTION_PRESETS.duration.heroText,
            delay: delay ?? 0,
            ease: MOTION_PRESETS.textAnime.heroEase,
            stagger: MOTION_PRESETS.stagger.heroChar,
            scrollTrigger: immediate
              ? undefined
              : {
                  trigger: container,
                  start: MOTION_PRESETS.trigger.heroStart,
                  once: MOTION_PRESETS.trigger.once,
                  toggleActions: MOTION_PRESETS.trigger.toggleActions,
                },
            onComplete: () => {
              split?.revert();
              split = null;
              gsap.set(target, { clearProps: "perspective" });
            },
          });
          return;
        }

        if (variant === "words") {
          // Matches Sunex `.text-anime-style-1`
          split = SplitText.create(target, {
            type: "words",
            aria: "auto",
          });

          tween = gsap.from(split.words, {
            x: MOTION_PRESETS.textAnime.headingX,
            autoAlpha: 0,
            duration: duration ?? MOTION_PRESETS.duration.text,
            delay: delay ?? MOTION_PRESETS.textAnime.headingDelay,
            stagger: MOTION_PRESETS.stagger.word,
            ease: MOTION_PRESETS.textAnime.headingEase,
            scrollTrigger: immediate
              ? undefined
              : {
                  trigger: container,
                  start: MOTION_PRESETS.trigger.start,
                  once: MOTION_PRESETS.trigger.once,
                  toggleActions: MOTION_PRESETS.trigger.toggleActions,
                },
            onComplete: () => {
              split?.revert();
              split = null;
            },
          });
          return;
        }

        // Default "heading": Matches Sunex `.text-anime-style-2`
        split = SplitText.create(target, {
          type: "words,chars",
          aria: "auto",
        });

        tween = gsap.from(split.chars, {
          x: MOTION_PRESETS.textAnime.headingX,
          autoAlpha: 0,
          duration: duration ?? MOTION_PRESETS.duration.text,
          delay: delay ?? MOTION_PRESETS.textAnime.headingDelay,
          stagger: MOTION_PRESETS.stagger.headingChar,
          ease: MOTION_PRESETS.textAnime.headingEase,
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: container,
                start: MOTION_PRESETS.trigger.start,
                once: MOTION_PRESETS.trigger.once,
                toggleActions: MOTION_PRESETS.trigger.toggleActions,
              },
          onComplete: () => {
            split?.revert();
            split = null;
          },
        });
      };

      if (typeof document !== "undefined" && document.fonts?.ready) {
        void document.fonts.ready.then(initSplit);
      } else {
        initSplit();
      }

      return () => {
        cancelled = true;
        tween?.kill();
        split?.revert();
        gsap.set(target, { clearProps: "perspective" });
      };
    },
    {
      scope: containerRef,
      dependencies: [variant, delay, duration, immediate],
    },
  );

  return (
    <div
      ref={containerRef}
      className={cn("min-w-0 overflow-x-clip", className)}
    >
      {children}
    </div>
  );
}
