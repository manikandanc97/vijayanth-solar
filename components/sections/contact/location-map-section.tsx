import { Clock, MapPin } from "lucide-react";
import { FadeIn } from "@/components/animations/fade-in";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { ContactPageContent } from "@/types/content";

export interface LocationMapSectionProps {
  content: ContactPageContent["location"];
  address: string | null;
}

/**
 * Contact Us Section 04 — Location & Map.
 * Displays confirmed or placeholder office location details beside a theme-matched
 * map container prepared for future live Google Maps integration.
 */
export function LocationMapSection({
  content,
  address,
}: LocationMapSectionProps) {
  const displayAddress = address ?? content.addressPlaceholder;

  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
      className="rounded-none"
    >
      <Container>
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Info Panel */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <SectionHeading
              as="h2"
              id={`${content.id}-heading`}
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="left"
              surface="light"
            />

            <FadeIn
              direction="up"
              distance={MOTION_PRESETS.distance.subtle}
              delay={0.12}
              className="flex flex-col gap-4 rounded-card border border-subtle bg-muted p-6"
            >
              <div className="flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <MapPin className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="flex flex-col gap-1">
                  <span className="text-eyebrow text-forest">
                    {content.addressLabel}
                  </span>
                  <p className="text-body text-text-secondary">
                    {displayAddress}
                  </p>
                </div>
              </div>

              <div className="h-px w-full bg-subtle" aria-hidden="true" />

              <div className="flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <Clock className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="flex flex-col gap-1">
                  <span className="text-eyebrow text-forest">
                    {content.hoursLabel}
                  </span>
                  <p className="text-supporting text-text-secondary">
                    {content.hoursPlaceholder}
                  </p>
                </div>
              </div>

              {content.directionsHref ? (
                <div className="pt-2">
                  <Button
                    asChild
                    variant="outline"
                    className="group w-full sm:w-auto"
                  >
                    <a
                      href={content.directionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MapPin
                        className="h-4.5 w-4.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{content.directionsLabel}</span>
                      <SignatureArrowIcon className="h-4.5 w-4.5 shrink-0" />
                    </a>
                  </Button>
                </div>
              ) : null}
            </FadeIn>
          </div>

          {/* Right Map Panel: Live Google Map only when verified directionsHref is configured */}
          <FadeIn
            direction="up"
            delay={0.16}
            className="relative flex aspect-video min-h-80 w-full overflow-hidden rounded-card border border-subtle bg-muted lg:col-span-7 lg:aspect-auto"
          >
            {content.directionsHref ? (
              <iframe
                title={content.mapTitle}
                src={
                  address
                    ? `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`
                    : content.directionsHref
                }
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full min-h-80 w-full border-0"
              />
            ) : (
              <div
                role="region"
                aria-label={content.mapTitle}
                className="flex h-full min-h-80 w-full flex-col items-center justify-center gap-4 bg-muted p-8 text-center"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-subtle bg-cream text-forest"
                >
                  <MapPin className="h-6 w-6" strokeWidth={1.7} />
                </span>
                <div className="flex max-w-md flex-col gap-1.5">
                  <p className="text-eyebrow text-forest">
                    {content.mapStatusLabel || "Location to be updated"}
                  </p>
                  <h3 className="text-feature-title font-display font-semibold text-dark">
                    {content.mapTitle}
                  </h3>
                  <p className="text-body text-text-secondary">
                    {content.mapDescription}
                  </p>
                </div>
              </div>
            )}
          </FadeIn>
        </div>
      </Container>
    </Section>
  );
}
