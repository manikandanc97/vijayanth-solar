import type { BlogContentBlock } from "@/types/content";

const AVERAGE_WORDS_PER_MINUTE = 200;

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Computes word count across structured article content blocks.
 */
export function countArticleWords(blocks: BlogContentBlock[]): number {
  return blocks.reduce((total, block) => {
    if (block.type === "list") {
      return (
        total +
        block.items.reduce((itemSum, item) => itemSum + countWords(item), 0)
      );
    }
    return total + countWords(block.text);
  }, 0);
}

/**
 * Calculates estimated reading time in minutes from structured article blocks.
 * Minimum 1 minute to ensure every published article displays a sensible estimate.
 */
export function calculateReadingTimeMinutes(
  blocks: BlogContentBlock[],
): number {
  const words = countArticleWords(blocks);
  return Math.max(1, Math.ceil(words / AVERAGE_WORDS_PER_MINUTE));
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} min read`;
}
