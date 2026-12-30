"use client";

import { type ReactNode, useRef } from "react";
import { useLoaderReady } from "@/components/animations/animation-provider";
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
   * Matches the verified Sunex SplitText animation styles:
   * - `"hero"` (`.text-anime-style-3`): chars slide in from `x: 50` with `perspective: 400` and `back.out(1.2)`.
   * - `"heading"` (`.text-anime-style-2`): chars slide in from `x: 20` with `power2.out` and `0.025s` stagger.
   * - `"words"` (`.text-anime-style-1`): words slide in from `x: 20` with `power2.out` and `0.05s` stagger.
   */
  variant?: "hero" | "heading" | "words";
  delay?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}

/**
 * Sunex-matched SplitText character/word horizontal slide reveal animation.
 * - Preserves responsive line wrapping and two-tone accent `<span>` colors inside `SectionHeading`.
 * - Uses `overflow-x-clip` on the wrapper so `x: 50` never triggers horizontal scrollbars on mobile.
 * - Reverts SplitText DOM cleanly on completion and unmount/Strict Mode.
 * - Pre-stages `immediate` headings smoothly behind the loader without 1-frame opacity flashes.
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
  const { isLoaderReady } = useLoaderReady();

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container || prefersReducedMotion()) return;

      registerGsapPlugins();

      const target =
        container.querySelector<HTMLElement>("h1, h2, h3, h4, p") ?? container;

      // Keep immediate heading hidden while the initial loader is still opaque.
      if (immediate && !isLoaderReady) {
        gsap.set(target, { opacity: 0 });
        return;
      }

      let split: SplitText | null = null;
      let ctx: gsap.Context | null = null;
      let cancelled = false;
      let completed = false;

      if (immediate) {
        gsap.set(target, { opacity: 0 });
      }

      const initSplit = () => {
        if (cancelled || !containerRef.current) return;

        ctx = gsap.context(() => {
          const scrollTriggerConfig = immediate
            ? undefined
            : {
                trigger: container,
                start:
                  variant === "hero"
                    ? MOTION_PRESETS.trigger.heroStart
                    : MOTION_PRESETS.trigger.start,
                once: MOTION_PRESETS.trigger.once,
                toggleActions: MOTION_PRESETS.trigger.toggleActions,
              };

          if (variant === "words") {
            split = SplitText.create(target, {
              type: "words",
              aria: "auto",
            });

            if (immediate) {
              gsap.set(split.words, {
                x: MOTION_PRESETS.textAnime.headingX,
                opacity: 0,
                willChange: "transform,opacity",
              });
              gsap.set(target, { opacity: 1 });

              gsap.to(split.words, {
                x: 0,
                opacity: 1,
                duration: duration ?? MOTION_PRESETS.duration.text,
                delay: delay ?? 0,
                stagger: MOTION_PRESETS.stagger.word,
                ease: MOTION_PRESETS.ease.out,
                force3D: true,
                onComplete: () => {
                  completed = true;
                  split?.revert();
                  split = null;
                  gsap.set(target, { clearProps: "opacity,transform" });
                },
              });
              return;
            }

            gsap.from(split.words, {
              x: MOTION_PRESETS.textAnime.headingX,
              opacity: 0,
              duration: duration ?? MOTION_PRESETS.duration.text,
              delay: delay ?? 0,
              stagger: MOTION_PRESETS.stagger.word,
              ease: MOTION_PRESETS.ease.out,
              force3D: true,
              scrollTrigger: scrollTriggerConfig,
              onComplete: () => {
                completed = true;
                split?.revert();
                split = null;
                gsap.set(target, { clearProps: "opacity,transform" });
              },
            });
            return;
          }

          // Sunex `.text-anime-style-3` (hero) & `.text-anime-style-2` (heading)
          split = SplitText.create(target, {
            type: "lines,words,chars",
            aria: "auto",
          });

          const isHero = variant === "hero";
          const charX = isHero
            ? MOTION_PRESETS.textAnime.heroX
            : MOTION_PRESETS.textAnime.headingX;
          const charDuration =
            duration ??
            (isHero
              ? MOTION_PRESETS.duration.heroText
              : MOTION_PRESETS.duration.text);
          const charDelay =
            delay ?? (isHero ? 0 : MOTION_PRESETS.textAnime.headingDelay);
          const charStagger = isHero
            ? MOTION_PRESETS.stagger.heroChar
            : MOTION_PRESETS.stagger.headingChar;
          const charEase = isHero
            ? MOTION_PRESETS.textAnime.heroEase
            : MOTION_PRESETS.textAnime.headingEase;

          if (isHero) {
            gsap.set(target, {
              perspective: MOTION_PRESETS.textAnime.heroPerspective,
            });
          }

          if (immediate) {
            gsap.set(split.chars, {
              x: charX,
              opacity: 0,
              willChange: "transform,opacity",
            });
            gsap.set(target, { opacity: 1 });

            gsap.to(split.chars, {
              x: 0,
              opacity: 1,
              duration: charDuration,
              delay: charDelay,
              stagger: charStagger,
              ease: charEase,
              force3D: true,
              scrollTrigger: scrollTriggerConfig,
              onComplete: () => {
                completed = true;
                split?.revert();
                split = null;
                gsap.set(target, {
                  clearProps: "perspective,opacity,transform",
                });
              },
            });
            return;
          }

          gsap.set(split.chars, { willChange: "transform,opacity" });

          gsap.from(split.chars, {
            x: charX,
            opacity: 0,
            duration: charDuration,
            delay: charDelay,
            stagger: charStagger,
            ease: charEase,
            force3D: true,
            scrollTrigger: scrollTriggerConfig,
            onComplete: () => {
              completed = true;
              split?.revert();
              split = null;
              gsap.set(target, { clearProps: "perspective,opacity,transform" });
            },
          });
        }, containerRef);
      };

      // Run synchronously when webfonts are already loaded to avoid flashes during scroll.
      if (
        typeof document !== "undefined" &&
        document.fonts &&
        document.fonts.status !== "loaded" &&
        document.fonts.ready
      ) {
        void document.fonts.ready.then(initSplit);
      } else {
        initSplit();
      }

      return () => {
        cancelled = true;
        ctx?.revert();
        split?.revert();
        split = null;
        if (completed || !immediate) {
          gsap.set(target, { clearProps: "perspective,opacity,transform" });
        }
      };
    },
    {
      scope: containerRef,
      dependencies: [variant, delay, duration, immediate, isLoaderReady],
    },
  );

  return (
    <div
      ref={containerRef}
      data-loader-stage={immediate ? "true" : undefined}
      className={cn("min-w-0 overflow-x-clip", className)}
    >
      {children}
    </div>
  );
}
