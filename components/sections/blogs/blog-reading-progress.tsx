"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils/cn";

export interface BlogReadingProgressProps {
  targetId: string;
}

/**
 * Subtle coral reading progress indicator anchored directly beneath the docked sticky navbar.
 * Updates transform scaleX imperatively via requestAnimationFrame to avoid scroll re-renders
 * and inline JSX style attributes.
 */
export function BlogReadingProgress({ targetId }: BlogReadingProgressProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const target = document.getElementById(targetId);
      const wrapper = wrapperRef.current;
      const bar = barRef.current;
      if (!target || !wrapper || !bar) return;

      const header = document.querySelector("header[data-header-state]");
      const isDocked = header?.getAttribute("data-header-state") === "docked";

      const rect = target.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const headerOffset = header ? header.getBoundingClientRect().height : 68;
      const totalScrollable = Math.max(
        rect.height - (viewportHeight - headerOffset),
        1,
      );
      const scrolled = headerOffset - rect.top;
      const ratio = Math.min(Math.max(scrolled / totalScrollable, 0), 1);

      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;

      if (isDocked && ratio >= 0) {
        wrapper.setAttribute("data-visible", "true");
        wrapper.classList.remove("opacity-0");
        wrapper.classList.add("opacity-100");
      } else {
        wrapper.setAttribute("data-visible", "false");
        wrapper.classList.remove("opacity-100");
        wrapper.classList.add("opacity-0");
      }
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    const header = document.querySelector("header[data-header-state]");
    const headerObserver = header ? new MutationObserver(scheduleUpdate) : null;
    if (header) {
      headerObserver?.observe(header, {
        attributes: true,
        attributeFilter: ["data-header-state"],
      });
    }

    updateProgress();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      headerObserver?.disconnect();
    };
  }, [targetId]);

  return (
    <div
      ref={wrapperRef}
      data-visible="false"
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-x-0 top-reading-progress z-30 h-0.5 bg-subtle/40 opacity-0 transition-opacity duration-200 motion-reduce:transition-none",
      )}
    >
      <div
        ref={barRef}
        className="h-full w-full reading-progress-bar bg-coral"
      />
    </div>
  );
}
