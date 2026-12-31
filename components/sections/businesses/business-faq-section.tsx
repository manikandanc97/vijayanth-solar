import { Mail } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { FaqAccordion } from "@/components/sections/home/faq-accordion";
import { FaqOrbitArtwork } from "@/components/sections/home/faq-orbit-artwork";
import { Button } from "@/components/ui/button";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { BusinessFaqBlock } from "@/types/content";

export interface BusinessFaqSectionProps {
  content: BusinessFaqBlock;
  surface?: "cream" | "muted";
}

/**
 * Shared FAQ band for business detail pages (/businesses/*).
 * Reuses the accessible FaqAccordion component and follows the alternating surface rhythm.
 */
export function BusinessFaqSection({
  content,
  surface = "muted",
}: BusinessFaqSectionProps) {
  return (
    <Section
      id={content.id}
      surface={surface}
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
    >
      <Container>
        <div className="grid grid-cols-faq-split gap-8 lg:items-start lg:gap-12">
          <div className="flex flex-col gap-6">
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
            <FaqOrbitArtwork />
            <FadeIn
              direction="up"
              distance={MOTION_PRESETS.distance.subtle}
              delay={0.24}
            >
              <Button asChild variant="coral" className="w-full sm:w-auto">
                <Link href={content.cta.href}>
                  <Mail className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span>{content.cta.label}</span>
                </Link>
              </Button>
            </FadeIn>
          </div>

          <FaqAccordion items={content.items} />
        </div>
      </Container>
    </Section>
  );
}
