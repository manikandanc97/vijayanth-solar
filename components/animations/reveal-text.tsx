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
      const isHero = variant === "hero";
      const isWords = variant === "words";
      const isCharacterReveal =
        !isWords && (isHero || target.matches("h1, h2"));
      const revealStyle = isWords
        ? "words"
        : isCharacterReveal
          ? "characters"
          : "lines";
      const stage = immediate ? null : gsap.set(target, { opacity: 0 });
      let split: SplitText | undefined;
      let characters: SplitText | undefined;

      const reveal = context.add("reveal", () => {
        stage?.revert();
        revealed.add(target);
        if (target.getBoundingClientRect().bottom <= 0) return;

        const perspective = isCharacterReveal
          ? gsap.set(target, {
              perspective: MOTION_PRESETS.textReveal.perspective,
            })
          : undefined;

        // Split only the heading entering the viewport. Keep the original DOM
        // for responsive wrapping and accessibility after the reveal.
        split = SplitText.create(target, {
          type: isWords ? "words" : isCharacterReveal ? "lines,words" : "lines",
          mask: revealStyle === "lines" ? "lines" : undefined,
          autoSplit: !isWords,
          tag: "span",
          linesClass: "motion-text-line",
          aria: "auto",
          onSplit: (current) => {
            if (isCharacterReveal) {
              // Measure whole words with the browser's native kerning before
              // constructing character boxes, which can widen a heading.
              const wordWidths = current.words.map(
                (word) => word.getBoundingClientRect().width,
              );
              gsap.set(current.words, {
                width: (index: number) => wordWidths[index],
                whiteSpace: "nowrap",
              });
              characters = SplitText.create(current.words, {
                type: "chars",
                tag: "span",
                charsClass: "motion-text-character",
                aria: "none",
              });
            }

            const pieces = isWords
              ? current.words
              : (characters?.chars ?? current.lines);

            return gsap.from(pieces, {
              ...MOTION_PRESETS.textReveal[revealStyle],
              duration:
                duration ??
                (isHero
                  ? MOTION_PRESETS.duration.heroText
                  : MOTION_PRESETS.duration.text),
              delay,
              stagger: isWords
                ? MOTION_PRESETS.stagger.word
                : isCharacterReveal
                  ? MOTION_PRESETS.stagger.character
                  : MOTION_PRESETS.stagger.line,
              ease: isCharacterReveal
                ? MOTION_PRESETS.ease.strongOut
                : MOTION_PRESETS.ease.out,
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

      if (immediate) {
        reveal();
      } else {
        ScrollTrigger.create({
          trigger: container,
          start: isCharacterReveal
            ? MOTION_PRESETS.trigger.headingStart
            : MOTION_PRESETS.trigger.start,
          once: MOTION_PRESETS.trigger.once,
          onEnter: () => reveal(),
        });
      }

      return () => split?.revert();
    },
    {
      scope: containerRef,
      dependencies: [variant, delay, duration, immediate, canPlay],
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
