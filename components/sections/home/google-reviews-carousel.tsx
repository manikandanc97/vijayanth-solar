"use client";

import { ArrowLeft, ArrowRight, ExternalLink, Quote, Star } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { GoogleIcon } from "@/components/icons/google-icon";
import { cn } from "@/lib/utils/cn";
import type { GoogleReviewItem } from "@/types/content";

export interface GoogleReviewsCarouselProps {
  reviews: GoogleReviewItem[];
  ratingPlaceholderLabel: string;
}

const STAR_INDICES = [1, 2, 3, 4, 5] as const;

export function GoogleReviewsCarousel({
  reviews,
  ratingPlaceholderLabel,
}: GoogleReviewsCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const count = reviews.length;

  const goTo = useCallback(
    (index: number) => {
      if (count === 0) return;
      const normalized = ((index % count) + count) % count;
      setActiveIndex(normalized);
    },
    [count],
  );

  const handlePrev = useCallback(
    () => goTo(activeIndex - 1),
    [activeIndex, goTo],
  );
  const handleNext = useCallback(
    () => goTo(activeIndex + 1),
    [activeIndex, goTo],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = event.clientX;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const delta = event.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const activeReview = reviews[activeIndex] ?? reviews[0];
  if (!activeReview) return null;

  return (
    <div
      id="google-reviews-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Google Reviews testimonials"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="flex h-full touch-pan-y flex-col justify-between gap-6 rounded-card bg-forest p-6 text-cream lg:p-8"
    >
      {/* Top Bar: Coral Quote Mark + Review Stars + Google Badge */}
      <div className="flex items-center justify-between gap-4">
        <Quote
          aria-hidden="true"
          className="h-8 w-8 shrink-0 fill-coral text-coral lg:h-10 lg:w-10"
        />

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            role="img"
            className="inline-flex items-center gap-1 text-coral"
            aria-label={
              activeReview.rating
                ? `Rated ${activeReview.rating} out of 5 stars`
                : ratingPlaceholderLabel
            }
          >
            {STAR_INDICES.map((star) => {
              const isFilled =
                activeReview.rating !== null &&
                activeReview.rating !== undefined
                  ? star <= activeReview.rating
                  : false;
              return (
                <Star
                  key={star}
                  aria-hidden="true"
                  strokeWidth={1.7}
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4",
                    isFilled ? "fill-coral text-coral" : "text-coral",
                  )}
                />
              );
            })}
            {!activeReview.rating && ratingPlaceholderLabel && (
              <span className="ml-1 hidden text-supporting text-text-inverse-muted sm:inline">
                {ratingPlaceholderLabel}
              </span>
            )}
          </div>
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream sm:h-9 sm:w-9"
          >
            <GoogleIcon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
          </span>
        </div>
      </div>

      {/* Active Slide Content */}
      <div
        key={activeReview.id}
        aria-live="polite"
        className="flex flex-col gap-6 transition-opacity duration-300 motion-reduce:transition-none"
      >
        <blockquote className="text-feature-title font-display font-medium text-pretty text-cream lg:text-card-title lg:leading-snug">
          “{activeReview.quote}”
        </blockquote>

        <div className="flex items-center justify-between gap-4 border-t border-border-dark pt-5 lg:pt-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-dark bg-dark text-supporting font-sans font-semibold text-cream tabular-nums lg:h-11 lg:w-11"
            >
              {activeReview.number}
            </span>
            <div className="flex flex-col">
              <span className="text-supporting font-sans font-semibold text-cream">
                {activeReview.reviewerName}
              </span>
              <span className="text-supporting font-sans text-text-inverse-muted">
                {activeReview.sourceLabel}
              </span>
            </div>
          </div>

          {activeReview.sourceUrl && (
            <a
              href={activeReview.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-touch shrink-0 items-center gap-1.5 rounded-button border border-border-dark px-3 text-xs font-medium text-cream transition-colors hover:bg-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
            >
              <span>View on Google</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Footer Controls: Progress Indicators + Coral Previous / Next Buttons */}
      <div className="flex items-center justify-between gap-4">
        <div
          className="flex items-center gap-2"
          role="group"
          aria-label="Select review slide"
        >
          {reviews.map((review, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={review.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show review ${index + 1}`}
                aria-pressed={isActive}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream motion-reduce:transition-none",
                  isActive
                    ? "w-8 bg-coral"
                    : "w-4 bg-cream opacity-30 hover:opacity-60",
                )}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous review"
            className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-full bg-coral text-coral-foreground transition-colors duration-200 hover:bg-coral-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream motion-reduce:transition-none"
          >
            <ArrowLeft className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next review"
            className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-full bg-coral text-coral-foreground transition-colors duration-200 hover:bg-coral-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream motion-reduce:transition-none"
          >
            <ArrowRight className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
