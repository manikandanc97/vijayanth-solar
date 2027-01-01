"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

export interface FooterWatermarkProps {
  text?: string;
  className?: string;
}

const FONT_SIZE = 96;
const STROKE_PAD = 6;
const BASE_HEIGHT = 112;

function getEstimatedViewBox(text: string): string {
  const estimatedWidth = Math.max(Math.ceil(text.length * 66), 360);
  return `0 0 ${estimatedWidth} ${BASE_HEIGHT}`;
}

/**
 * Approved oversized outlined footer brand watermark.
 * Dynamically fits its SVG viewBox to the exact rendered text bounds so any
 * company name length scales down cleanly to fit the container width with
 * zero clipping across mobile, tablet, and desktop viewports.
 */
export function FooterWatermark({
  text = "COSMIC POWERS",
  className,
}: FooterWatermarkProps) {
  const textRef = useRef<SVGTextElement | null>(null);
  const [viewBox, setViewBox] = useState<string>(() =>
    getEstimatedViewBox(text),
  );

  useLayoutEffect(() => {
    const node = textRef.current;
    if (!node) return;

    const measure = () => {
      try {
        const bbox = node.getBBox();
        if (bbox.width > 0 && bbox.height > 0) {
          const x = Math.floor(bbox.x - STROKE_PAD);
          const y = Math.floor(bbox.y - STROKE_PAD);
          const width = Math.ceil(bbox.width + STROKE_PAD * 2);
          const height = Math.ceil(bbox.height + STROKE_PAD * 2);
          setViewBox(`${x} ${y} ${width} ${height}`);
        }
      } catch {
        // Fallback keeps estimated viewBox if SVG bounding box is unavailable
      }
    };

    measure();
  }, [text]);

  useEffect(() => {
    const node = textRef.current;
    if (!node || typeof document === "undefined" || !document.fonts?.ready) {
      return;
    }

    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (cancelled || !textRef.current) return;
      try {
        const bbox = textRef.current.getBBox();
        if (bbox.width > 0 && bbox.height > 0) {
          const x = Math.floor(bbox.x - STROKE_PAD);
          const y = Math.floor(bbox.y - STROKE_PAD);
          const width = Math.ceil(bbox.width + STROKE_PAD * 2);
          const height = Math.ceil(bbox.height + STROKE_PAD * 2);
          setViewBox(`${x} ${y} ${width} ${height}`);
        }
      } catch {
        // Ignore if unmounted or not rendered
      }
    });

    return () => {
      cancelled = true;
    };
  }, [text]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "footer-watermark-wrap w-full overflow-hidden select-none",
        className,
      )}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        role="presentation"
        className="block h-auto max-h-24 w-full lg:max-h-28"
      >
        <text
          ref={textRef}
          x={0}
          y={FONT_SIZE * 0.92}
          textAnchor="start"
          fontSize={FONT_SIZE}
          className="footer-watermark-svg-text"
        >
          {text}
        </text>
      </svg>
    </div>
  );
}
