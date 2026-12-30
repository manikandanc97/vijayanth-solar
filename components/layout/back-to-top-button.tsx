"use client";

import { ArrowUp } from "lucide-react";

/**
 * Accessible Back to Top button for the global footer.
 * Respects prefers-reduced-motion when scrolling to the top of the document.
 */
export function BackToTopButton() {
  function handleScrollTop() {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label="Back to top"
      className="inline-flex h-touch w-touch shrink-0 cursor-pointer items-center justify-center rounded-full border border-cream/35 text-cream transition-colors duration-200 hover:border-coral hover:bg-coral hover:text-coral-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
    >
      <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.2} aria-hidden="true" />
    </button>
  );
}
