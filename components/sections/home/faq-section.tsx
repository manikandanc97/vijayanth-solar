import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { FaqAccordion } from "@/components/sections/home/faq-accordion";
import { Button } from "@/components/ui/button";
import { MOTION_PRESETS } from "@/lib/animations/presets";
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
            <FadeIn
              direction="none"
              scale={MOTION_PRESETS.scale.radialFrom}
              delay={0.18}
              className="hidden pt-2 lg:block"
            >
              <svg
                viewBox="0 0 220 220"
                fill="none"
                aria-hidden="true"
                className="h-48 w-48 text-forest select-none"
              >
                {/* Outer dashed ring + coral planet node (clockwise) */}
                <g className="animate-orbit-outer">
                  <circle
                    cx="110"
                    cy="110"
                    r="96"
                    stroke="currentColor"
                    strokeOpacity={0.42}
                    strokeWidth={1.3}
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="110"
                    cy="14"
                    r="4.5"
                    fill="currentColor"
                    className="text-coral"
                  />
                </g>

                {/* Middle solid ring + forest & coral nodes (counter-clockwise) */}
                <g className="animate-orbit-mid">
                  <circle
                    cx="110"
                    cy="110"
                    r="70"
                    stroke="currentColor"
                    strokeOpacity={0.5}
                    strokeWidth={1.35}
                  />
                  <circle
                    cx="171"
                    cy="75"
                    r="4"
                    fill="currentColor"
                    fillOpacity={0.85}
                  />
                  <circle
                    cx="110"
                    cy="180"
                    r="4"
                    fill="currentColor"
                    className="text-coral"
                  />
                  <circle
                    cx="40"
                    cy="110"
                    r="3.5"
                    fill="currentColor"
                    fillOpacity={0.75}
                  />
                </g>

                {/* Inner dashed ring (clockwise) */}
                <g className="animate-orbit-inner">
                  <circle
                    cx="110"
                    cy="110"
                    r="44"
                    stroke="currentColor"
                    strokeOpacity={0.45}
                    strokeWidth={1.3}
                    strokeDasharray="3 5"
                  />
                </g>

                {/* Central pulsing energy core */}
                <g className="animate-core-pulse">
                  <circle
                    cx="110"
                    cy="110"
                    r="18"
                    fill="currentColor"
                    fillOpacity={0.18}
                    stroke="currentColor"
                    strokeOpacity={0.65}
                    strokeWidth={1.6}
                  />
                  <path
                    d="M112.5 101L105.5 111.2H110.5L109.2 119L116.5 108.5H111.5L112.5 101Z"
                    fill="currentColor"
                    className="text-coral"
                  />
                </g>
              </svg>
            </FadeIn>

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
