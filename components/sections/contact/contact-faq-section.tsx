import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { FaqAccordion } from "@/components/sections/home/faq-accordion";
import { FaqOrbitArtwork } from "@/components/sections/home/faq-orbit-artwork";
import type { ContactPageContent } from "@/types/content";

export interface ContactFaqSectionProps {
  content: ContactPageContent["faq"];
}

/**
 * Contact Us Section 05 — Compact Contact FAQ.
 * Reuses the established split SectionHeading + FaqAccordion pattern.
 */
export function ContactFaqSection({ content }: ContactFaqSectionProps) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="compact"
      aria-labelledby={`${content.id}-heading`}
      className="rounded-none"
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
          </div>

          <FaqAccordion items={content.items} />
        </div>
      </Container>
    </Section>
  );
}
