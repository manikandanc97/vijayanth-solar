import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Custom tailwind-merge instance aware of project theme utilities defined in app/globals.css.
 * Prevents custom font-size utilities (e.g. text-heading-1) from conflicting with
 * text color utilities (e.g. text-forest or text-heading-accent).
 */
const customTwMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "hero-h1",
            "heading-1",
            "heading-2",
            "heading-3",
            "card-title",
            "feature-title",
            "body",
            "supporting",
            "eyebrow",
            "button",
          ],
        },
      ],
      "max-w": [{ "max-w": ["site"] }],
      h: [{ h: ["header", "button"] }],
      "min-h": [{ "min-h": ["touch"] }],
      "min-w": [{ "min-w": ["touch"] }],
      rounded: [{ rounded: ["button", "card", "media", "input"] }],
      py: [{ py: ["section", "section-compact", "section-lg"] }],
      px: [{ px: ["gutter"] }],
      gap: [{ gap: ["section", "card"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return customTwMerge(clsx(inputs));
}
