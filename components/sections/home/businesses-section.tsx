import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { BusinessesAccordion } from "@/components/sections/home/businesses-accordion";
import type { BusinessesContent } from "@/types/content";

export interface BusinessesSectionProps {
  content: BusinessesContent;
}

/**
 * Section 04 — Our Businesses.
 * Server Component wrapper reproducing the approved Google Stitch layout
 * (Home — Desktop `node_3455428337903841302`, Home — Mobile `node_11470006088512614007`).
 * Interactive image accordion state is isolated in `BusinessesAccordion`.
 */
export function BusinessesSection({ content }: BusinessesSectionProps) {
  return (
    <Section
      id="businesses"
      surface="muted"
      spacing="default"
      aria-labelledby="businesses-heading"
      className="rounded-none"
    >
      <Container>
        <div className="flex flex-col gap-8 lg:gap-12">
          <div className="border-b border-subtle pb-6 lg:pb-8">
            <SectionHeading
              as="h2"
              id="businesses-heading"
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="split"
              surface="light"
            />
          </div>

          <BusinessesAccordion items={content.items} />
        </div>
      </Container>
    </Section>
  );
}
