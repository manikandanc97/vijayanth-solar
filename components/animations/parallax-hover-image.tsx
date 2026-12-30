"use client";

import { type ReactNode, useRef } from "react";
import { gsap, useMotion } from "@/lib/animations/gsap";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";

export interface ParallaxHoverImageProps {
  children: ReactNode;
  /** Optional class for the stationary outer clipping frame. */
  className?: string;
  /** Optional class for the inner moving parallax layer. */
  mediaClassName?: string;
}

/**
 * Signature Cinematic Parallax Image Hover.
 * - Keeps the outer container completely stationary and preserves border radii & borders.
 * - Uses a fixed overscan (`1.06`) on the inner layer so cursor movement never exposes edges.
 * - Gently shifts the inner image opposite to the cursor direction using `gsap.quickTo`
 *   (max ±9px X, ±7px Y, dynamically clamped to available overscan per image size).
 * - Smoothly returns to `(0, 0)` on pointer leave with zero React re-renders.
 * - Active only on fine-pointer, hover-capable devices and disabled for reduced motion.
 * - Lives inside its own layer so scroll-reveal transforms (`RevealImage`) never collide.
 */
export function ParallaxHoverImage({
  children,
  className,
  mediaClassName,
}: ParallaxHoverImageProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);

  useMotion(
    () => {
      const frame = frameRef.current;
      const media = mediaRef.current;
      if (!frame || !media) return;

      const { overscan, maxX, maxY, duration, ease, pointerQuery } =
        MOTION_PRESETS.imageHover;
      if (!window.matchMedia(pointerQuery).matches) return;

      const trigger =
        frame.closest<HTMLElement>("[data-parallax-hover-trigger]") ?? frame;
      const overscanMarginRatio = (overscan - 1) / 2;

      gsap.set(media, { scale: overscan, x: 0, y: 0, force3D: true });

      const xTo = gsap.quickTo(media, "x", { duration, ease, force3D: true });
      const yTo = gsap.quickTo(media, "y", { duration, ease, force3D: true });

      const handlePointerMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const triggerRect = trigger.getBoundingClientRect();
        const frameRect = frame.getBoundingClientRect();
        if (
          triggerRect.width === 0 ||
          triggerRect.height === 0 ||
          frameRect.width === 0 ||
          frameRect.height === 0
        ) {
          return;
        }

        const clampedMaxX = Math.min(
          maxX,
          Math.max(0, frameRect.width * overscanMarginRatio - 0.5),
        );
        const clampedMaxY = Math.min(
          maxY,
          Math.max(0, frameRect.height * overscanMarginRatio - 0.5),
        );

        const normalizedX = Math.max(
          -1,
          Math.min(
            1,
            ((event.clientX - triggerRect.left) / triggerRect.width - 0.5) * 2,
          ),
        );
        const normalizedY = Math.max(
          -1,
          Math.min(
            1,
            ((event.clientY - triggerRect.top) / triggerRect.height - 0.5) * 2,
          ),
        );

        xTo(-normalizedX * clampedMaxX);
        yTo(-normalizedY * clampedMaxY);
      };

      const handlePointerLeave = () => {
        xTo(0);
        yTo(0);
      };

      trigger.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      trigger.addEventListener("pointerleave", handlePointerLeave, {
        passive: true,
      });

      return () => {
        trigger.removeEventListener("pointermove", handlePointerMove);
        trigger.removeEventListener("pointerleave", handlePointerLeave);
        gsap.set(media, { clearProps: "transform" });
      };
    },
    { scope: frameRef },
  );

  return (
    <div
      ref={frameRef}
      data-parallax-hover-frame="true"
      className={cn("relative h-full w-full overflow-hidden", className)}
    >
      <div
        ref={mediaRef}
        data-parallax-hover-media="true"
        className={cn(
          "parallax-hover-media relative h-full w-full",
          mediaClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}
