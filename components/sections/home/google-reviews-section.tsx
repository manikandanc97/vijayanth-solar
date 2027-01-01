import { Star } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { GoogleIcon } from "@/components/icons/google-icon";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { GoogleReviewsCarousel } from "@/components/sections/home/google-reviews-carousel";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { GoogleReviewsContent } from "@/types/content";

export interface GoogleReviewsSectionProps {
  content: GoogleReviewsContent;
}

const STAR_INDICES = [1, 2, 3, 4, 5] as const;

/**
 * Section 07 — Google Reviews (replaces homepage Contact section).
 * Mirrors the approved Google Stitch 5/7 split layout on muted surface.
 */
export function GoogleReviewsSection({ content }: GoogleReviewsSectionProps) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="default"
      aria-labelledby="google-reviews-heading"
      className="rounded-none border-t border-subtle"
    >
      <Container>
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column (~40%): Heading, Description, Google Summary & CTA */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5 lg:gap-8">
            <SectionHeading
              as="h2"
              id="google-reviews-heading"
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="left"
              surface="light"
            />

            <div className="flex flex-col gap-5 lg:gap-6">
              {/* Compact Google Rating Summary */}
              <FadeIn direction="up" delay={0.14}>
                <div className="flex items-center gap-3 rounded-card border border-subtle bg-cream px-4 py-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-muted"
                  >
                    <GoogleIcon className="h-5 w-5" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-supporting font-sans font-semibold text-forest tabular-nums">
                        {content.summaryTitle}
                      </span>
                      <span
                        role="img"
                        className="inline-flex items-center gap-0.5 text-coral-accessible"
                        aria-label={
                          content.googleRating !== null &&
                          content.googleRating !== undefined
                            ? `Rated ${content.googleRating.toFixed(1)} out of 5 stars on Google`
                            : "Verified Google Reviews"
                        }
                      >
                        {STAR_INDICES.map((star) => {
                          const isFilled =
                            content.googleRating !== null &&
                            content.googleRating !== undefined
                              ? star <= Math.round(content.googleRating)
                              : true;
                          return (
                            <Star
                              key={star}
                              aria-hidden="true"
                              strokeWidth={1.7}
                              className={
                                isFilled
                                  ? "h-3.5 w-3.5 shrink-0 fill-coral-accessible text-coral-accessible"
                                  : "h-3.5 w-3.5 shrink-0 text-coral-accessible opacity-40"
                              }
                            />
                          );
                        })}
                      </span>
                    </div>
                    <span className="text-supporting font-sans text-text-secondary">
                      {content.summaryStatus}
                    </span>
                  </div>
                </div>
              </FadeIn>

              {/* View Google Reviews Text CTA */}
              <FadeIn direction="up" delay={0.22}>
                <Link
                  href={content.cta.href}
                  target={content.googleMapsUrl ? "_blank" : undefined}
                  rel={
                    content.googleMapsUrl ? "noopener noreferrer" : undefined
                  }
                  className="group inline-flex min-h-touch w-fit items-center gap-3 rounded-button text-button text-forest transition-colors duration-200 hover:text-forest-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <span>{content.cta.label}</span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-coral text-coral-foreground transition-colors duration-200 group-hover:bg-coral-hover group-hover:text-coral-foreground motion-reduce:transition-none"
                  >
                    <SignatureArrowIcon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                  </span>
                </Link>
              </FadeIn>
            </div>
          </div>

          {/* Right Column (~60%): Forest Green Featured Testimonial Carousel */}
          <FadeIn
            direction="right"
            distance={MOTION_PRESETS.distance.large}
            delay={0.1}
            className="lg:col-span-7"
          >
            <GoogleReviewsCarousel
              reviews={content.reviews}
              ratingPlaceholderLabel={content.ratingPlaceholderLabel}
            />
          </FadeIn>
        </div>
      </Container>
    </Section>
  );
}
