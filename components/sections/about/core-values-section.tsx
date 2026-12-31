import { Handshake, Leaf, ShieldCheck, Scale } from "lucide-react";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type {
  AboutCoreValuesContent,
  AboutValueIconName,
} from "@/types/content";

export interface CoreValuesSectionProps {
  content: AboutCoreValuesContent;
}

function ValueIcon({ icon }: { icon: AboutValueIconName }) {
  switch (icon) {
    case "responsibility":
      return <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />;
    case "integrity":
      return <Scale className="h-5 w-5" strokeWidth={1.75} />;
    case "sustainability":
      return <Leaf className="h-5 w-5" strokeWidth={1.75} />;
    case "collaboration":
      return <Handshake className="h-5 w-5" strokeWidth={1.75} />;
  }
}

/**
 * Section 05 — Our Core Values ("Principles That Power Our Progress.").
 * Compact numbered editorial ledger with crisp horizontal dividers, meaningful icons,
 * and asymmetric header-to-list proportions without heavy card boxes.
 */
export function CoreValuesSection({ content }: CoreValuesSectionProps) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="default"
      aria-labelledby="core-values-heading"
    >
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-5">
            <SectionHeading
              as="h2"
              id="core-values-heading"
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="left"
              surface="light"
            />
          </div>

          <StaggerReveal
            selector="li"
            stagger={MOTION_PRESETS.stagger.card}
            className="lg:col-span-7"
          >
            <ol className="flex flex-col divide-y divide-subtle border-y border-subtle">
              {content.items.map((item) => (
                <li
                  key={item.id}
                  className="group grid grid-cols-1 gap-4 py-6 transition-colors duration-200 sm:grid-cols-12 sm:items-center sm:gap-6 lg:py-7"
                >
                  <div className="flex items-center gap-4 sm:col-span-5">
                    <span className="font-display text-sm font-semibold text-forest tabular-nums">
                      {item.number}
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest transition-colors duration-200 group-hover:border-forest group-hover:bg-forest group-hover:text-coral"
                    >
                      <ValueIcon icon={item.icon} />
                    </span>
                    <h3 className="text-feature-title font-display text-forest">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-body text-pretty text-text-secondary sm:col-span-7">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </StaggerReveal>
        </div>
      </Container>
    </Section>
  );
}
