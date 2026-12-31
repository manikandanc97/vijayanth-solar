"use client";

import { type ReactNode, useRef } from "react";
import { useLoaderReady } from "@/components/animations/animation-provider";
import {
  gsap,
  ScrollTrigger,
  SplitText,
  useMotion,
} from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

export interface RevealTextProps {
  children: ReactNode;
  variant?: "hero" | "heading" | "words";
  delay?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}

export function RevealText({
  children,
  variant = "heading",
  delay = 0,
  duration,
  immediate = false,
  className,
}: RevealTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isLoaderReady } = useLoaderReady();
  const canPlay = !immediate || isLoaderReady;

  useMotion(
    (context, revealed) => {
      const container = containerRef.current;
      if (!container || !canPlay) return;

      const target =
        container.querySelector<HTMLElement>("h1, h2, h3, h4, p") ?? container;
      if (revealed.has(target)) return;

      const isWords = variant === "words";
      const isCharacterReveal =
        !isWords && (variant === "hero" || target.matches("h1, h2"));
      const heading = MOTION_PRESETS.textReveal.heading;

      let split: SplitText | undefined;
      let characters: SplitText | undefined;
      const stage = immediate ? null : gsap.set(target, { opacity: 0 });

      const reveal = context.add("reveal", () => {
        stage?.revert();
        if (revealed.has(target)) return;
        revealed.add(target);
        if (target.getBoundingClientRect().bottom <= 0) return;

        const perspective = isCharacterReveal
          ? gsap.set(target, { perspective: heading.perspective })
          : undefined;

        // Returning the tween lets SplitText carry its elapsed time across re-splits.
        split = SplitText.create(target, {
          type: isCharacterReveal ? "lines,words" : isWords ? "words" : "lines",
          mask: isCharacterReveal || isWords ? undefined : "lines",
          autoSplit: !isWords,
          tag: "span",
          linesClass: isCharacterReveal
            ? "motion-text-line block"
            : "motion-text-line",
          aria: "auto",
          onSplit: (current) => {
            let pieces = isWords ? current.words : current.lines;
            if (isCharacterReveal) {
              // Keep each word's shaped width when its glyphs become separate boxes.
              const widths = current.words.map(
                (word) => word.getBoundingClientRect().width,
              );
              gsap.set(current.words, {
                display: "inline-block",
                width: (index: number) => widths[index],
                whiteSpace: "nowrap",
              });
              characters = SplitText.create(current.words, {
                type: "chars",
                tag: "span",
                charsClass: "motion-text-character inline-block",
                aria: "none",
              });
              pieces = characters.chars;
            }

            return gsap.from(pieces, {
              ...(isCharacterReveal
                ? heading.from
                : MOTION_PRESETS.textReveal[isWords ? "words" : "lines"]),
              duration:
                duration ??
                (isCharacterReveal
                  ? heading.duration
                  : MOTION_PRESETS.duration.text),
              delay,
              force3D: isCharacterReveal ? false : "auto",
              stagger: isCharacterReveal
                ? heading.stagger
                : isWords
                  ? MOTION_PRESETS.stagger.word
                  : MOTION_PRESETS.stagger.line,
              ease: isCharacterReveal ? heading.ease : MOTION_PRESETS.ease.out,
              onComplete: () => {
                current.revert();
                perspective?.revert();
              },
            });
          },
          onRevert: () => {
            characters?.revert();
            characters = undefined;
          },
        });
      });

      const rect = target.getBoundingClientRect();
      if (rect.bottom <= 0) {
        stage?.revert();
        revealed.add(target);
        return;
      }

      const triggerRatio = isCharacterReveal ? 0.9 : 0.85;
      const isAlreadyInView = rect.top <= window.innerHeight * triggerRatio;

      if (immediate) {
        reveal();
      } else if (isAlreadyInView) {
        if (isLoaderReady) {
          reveal();
        }
      } else {
        ScrollTrigger.create({
          trigger: target,
          start: isCharacterReveal
            ? heading.start
            : MOTION_PRESETS.trigger.start,
          once: MOTION_PRESETS.trigger.once,
          onEnter: () => reveal(),
          onRefresh: (self) => {
            if (isLoaderReady && (self.isActive || self.progress > 0)) {
              reveal();
            }
          },
        });
      }

      return () => split?.revert();
    },
    {
      scope: containerRef,
      dependencies: [
        variant,
        delay,
        duration,
        immediate,
        canPlay,
        isLoaderReady,
      ],
    },
  );

  return (
    <div
      ref={containerRef}
      data-loader-stage={immediate ? "true" : undefined}
      className={cn("min-w-0", className)}
    >
      {children}
    </div>
  );
}
