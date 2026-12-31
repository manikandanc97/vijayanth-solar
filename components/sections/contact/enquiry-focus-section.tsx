import Link from "next/link";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type {
  BusinessShowcaseIconName,
  ContactPageContent,
} from "@/types/content";

export interface EnquiryFocusSectionProps {
  content: ContactPageContent["enquiryFocus"];
}

function FocusIcon({ name }: { name: BusinessShowcaseIconName }) {
  if (name === "wind") {
    return <WindTurbineIcon className="h-6 w-6" />;
  }
  if (name === "power") {
    return <PowerEnergyIcon className="h-6 w-6" />;
  }
  return <SolarPanelIcon className="h-6 w-6" />;
}

/**
 * Contact Us Section 03 — Business Enquiry Focus.
 * Clean three-item layout introducing Solar Plant, Wind Mill, and Power Sales.
 */
export function EnquiryFocusSection({ content }: EnquiryFocusSectionProps) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="compact"
      aria-labelledby={`${content.id}-heading`}
      className="rounded-none"
    >
      <Container className="flex flex-col gap-8 lg:gap-10">
        <SectionHeading
          as="h2"
          id={`${content.id}-heading`}
          eyebrow={content.eyebrow}
          title={content.heading}
          accent={content.headingAccent}
          description={content.description}
          layout="split"
          surface="light"
        />

        <StaggerReveal
          selector="[data-enquiry-focus-card]"
          stagger={MOTION_PRESETS.stagger.column}
          distance={MOTION_PRESETS.distance.subtle}
          className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-6"
        >
          {content.items.map((item) => (
            <Link
              key={item.id}
              data-enquiry-focus-card={item.id}
              href={item.href}
              className="group flex h-full flex-col justify-between gap-6 rounded-card border border-subtle bg-cream p-6 transition-colors duration-200 hover:border-forest/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <div className="flex flex-col gap-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-subtle bg-muted text-forest transition-colors duration-200 group-hover:border-forest group-hover:bg-forest group-hover:text-cream"
                >
                  <FocusIcon name={item.icon} />
                </span>

                <div className="flex flex-col gap-2">
                  <h3 className="text-card-title font-display font-semibold text-forest">
                    {item.title}
                  </h3>
                  <p className="text-supporting text-pretty text-text-secondary">
                    {item.description}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-2 text-button font-semibold text-forest transition-colors duration-200 group-hover:text-heading-accent">
                <span>Explore {item.title}</span>
                <SignatureArrowIcon className="h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
              </span>
            </Link>
          ))}
        </StaggerReveal>
      </Container>
    </Section>
  );
}
