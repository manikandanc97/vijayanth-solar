import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { FaqAccordion } from "@/components/sections/home/faq-accordion";
import { FaqOrbitArtwork } from "@/components/sections/home/faq-orbit-artwork";
import { Button } from "@/components/ui/button";
import type { FaqSectionContent } from "@/types/content";

export interface FaqSectionProps {
  content: FaqSectionContent;
}

/**
 * Section 09 — Frequently Asked Questions (40:60 split layout).
 * Mirrors the approved Google Stitch layout on muted surface with
 * an animated radial energy orbit artwork, staggered accordion reveals,
 * and a bottom-aligned primary action button.
 */
export function FaqSection({ content }: FaqSectionProps) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="compact"
      aria-labelledby="faq-heading"
      className="rounded-none"
    >
      <Container>
        <div className="grid grid-cols-faq-split items-start gap-8 lg:gap-12">
          {/* Left Column (40%): Intro, Animated Energy Orbit Artwork & Bottom CTA Button */}
          <div className="flex flex-col gap-6">
            <SectionHeading
              as="h2"
              id="faq-heading"
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="left"
              surface="light"
            />

            {/* Animated Radial Renewable Energy Orbit Artwork (Desktop) */}
            <FaqOrbitArtwork />

            {/* Primary Contact CTA Button at the bottom */}
            <FadeIn direction="up" delay={0.24}>
              <Button
                asChild
                variant="coral"
                size="default"
                className="group w-full sm:w-auto"
              >
                <Link href={content.cta.href}>
                  <MessageCircle
                    className="h-4.5 w-4.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{content.cta.label}</span>
                  <SignatureArrowIcon className="h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                </Link>
              </Button>
            </FadeIn>
          </div>

          {/* Right Column (60%): Interactive Accordion (01–05) */}
          <FaqAccordion items={content.items} />
        </div>
      </Container>
    </Section>
  );
}
