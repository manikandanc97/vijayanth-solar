"use client";

import { useRef } from "react";
import { gsap, useMotion } from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

export interface CountUpProps {
  value: string;
  duration?: number;
  delay?: number;
  start?: string;
  className?: string;
}

interface ParsedNumericValue {
  prefix: string;
  number: number;
  suffix: string;
  decimals: number;
  padLength: number;
  useGrouping: boolean;
}

function parseNumericValue(raw: string): ParsedNumericValue | null {
  const match = raw.match(/^([^\d-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return null;

  const prefix = match[1] ?? "";
  const numStr = match[2] ?? "";
  const suffix = match[3] ?? "";

  const cleanStr = numStr.replaceAll(",", "");
  const numeric = Number.parseFloat(cleanStr);
  if (!Number.isFinite(numeric)) return null;

  const dotIndex = cleanStr.indexOf(".");
  const decimals = dotIndex >= 0 ? cleanStr.length - dotIndex - 1 : 0;
  const intPart = dotIndex >= 0 ? cleanStr.slice(0, dotIndex) : cleanStr;
  const padLength =
    intPart.length > 1 && intPart.startsWith("0") ? intPart.length : 0;

  return {
    prefix,
    number: numeric,
    suffix,
    decimals,
    padLength,
    useGrouping: numStr.includes(","),
  };
}

function formatCountValue(current: number, parsed: ParsedNumericValue): string {
  const fixed = current.toFixed(parsed.decimals);
  let formatted = fixed;

  if (parsed.useGrouping) {
    const [intStr = "0", decStr] = fixed.split(".");
    const grouped = Number(intStr).toLocaleString("en-US");
    formatted = decStr !== undefined ? `${grouped}.${decStr}` : grouped;
  } else if (parsed.padLength > 0) {
    const [intStr = "0", decStr] = fixed.split(".");
    const padded = intStr.padStart(parsed.padLength, "0");
    formatted = decStr !== undefined ? `${padded}.${decStr}` : padded;
  }

  return `${parsed.prefix}${formatted}${parsed.suffix}`;
}

/**
 * Scroll-triggered count-up animation for verified numeric metrics.
 * - Adapts duration proportionally for tiny integers (e.g. "03") so counting
 *   feels smooth instead of a sluggish choppy staircase jump.
 * - Preserves prefixes, suffixes, decimals, commas, and leading zeros (e.g. "03").
 * - Leaves non-numeric placeholder strings (e.g. "TBD", "--") completely untouched.
 * - Always renders the final value in SSR HTML and under `prefers-reduced-motion`.
 */
export function CountUp({
  value,
  duration = MOTION_PRESETS.duration.counter,
  delay = 0,
  start = MOTION_PRESETS.trigger.counterStart,
  className,
}: CountUpProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useMotion(
    (_, revealed) => {
      const el = spanRef.current;
      if (!el || revealed.has(el)) return;

      const parsed = parseNumericValue(value.trim());
      if (!parsed || parsed.number === 0) return;

      // Avoid choppy multi-second integer steps for very small counts like "03".
      const absNum = Math.abs(parsed.number);
      const effectiveDuration =
        parsed.decimals === 0 && absNum <= 10
          ? Math.min(duration, Math.max(0.65, absNum * 0.24))
          : duration;

      const counter = { val: 0 };
      let renderedValue = value;

      gsap.to(counter, {
        val: parsed.number,
        duration: effectiveDuration,
        delay,
        ease: MOTION_PRESETS.ease.counter,
        onStart: () => {
          revealed.add(el);
        },
        scrollTrigger: {
          trigger: el,
          start,
          once: MOTION_PRESETS.trigger.once,
          toggleActions: MOTION_PRESETS.trigger.toggleActions,
        },
        onUpdate: () => {
          const nextValue = formatCountValue(counter.val, parsed);
          if (nextValue === renderedValue) return;
          renderedValue = nextValue;
          el.textContent = nextValue;
        },
        onComplete: () => {
          renderedValue = value;
          el.textContent = value;
        },
      });

      return () => {
        if (el.textContent === renderedValue && renderedValue !== value) {
          el.textContent = value;
        }
      };
    },
    { scope: spanRef, dependencies: [value, duration, delay, start] },
  );

  return (
    <span ref={spanRef} className={cn("tabular-nums", className)}>
      {value}
    </span>
  );
}
