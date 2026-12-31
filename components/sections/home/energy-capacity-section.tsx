import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { EnergyOrbitGraphic } from "@/components/sections/home/energy-orbit-graphic";
import { CapacityMetric } from "@/components/ui/capacity-metric";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { EnergyCapacityContent } from "@/types/content";

export interface EnergyCapacitySectionProps {
  content: EnergyCapacityContent;
}

/**
 * Section 06 — Renewable Energy Capacity ("Our Energy Footprint").
 * Server Component reproducing the approved Google Stitch layout
 * (Home — Desktop `node_3455428337903841302`, Home — Mobile `node_11470006088512614007`).
 */
export function EnergyCapacitySection({ content }: EnergyCapacitySectionProps) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="default"
      aria-labelledby="footprint-heading"
      className="rounded-none"
    >
      <Container>
        <div className="flex flex-col gap-8 lg:gap-12">
          {/* Asymmetric Top Composition: Editorial Heading + Total Installed Capacity on Left, Radial Orbit Graphic on Right */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col gap-6 lg:col-span-7 lg:gap-8">
              <SectionHeading
                as="h2"
                id="footprint-heading"
                eyebrow={content.eyebrow}
                title={content.heading}
                accent={content.headingAccent}
                description={content.description}
                layout="left"
                surface="light"
              />

              <FadeIn direction="up" delay={0.14}>
                <CapacityMetric
                  id={content.totalInstalled.id}
                  label={content.totalInstalled.label}
                  value={content.totalInstalled.formattedValue}
                  unit={content.totalInstalled.unit}
                  description={content.totalInstalled.description}
                  scope="installed"
                  variant="primary"
                />
              </FadeIn>
            </div>

            <FadeIn
              direction="none"
              scale={MOTION_PRESETS.scale.radialFrom}
              duration={MOTION_PRESETS.duration.image}
              delay={0.16}
              className="flex items-center justify-center lg:col-span-5"
            >
              <EnergyOrbitGraphic />
            </FadeIn>
          </div>

          {/* Supporting Capacity Metrics: 3-Column Editorial Grid with Dividers */}
          <StaggerReveal
            selector="[data-metric-id]"
            distance={0}
            stagger={MOTION_PRESETS.stagger.card}
            className="grid grid-cols-1 divide-y divide-subtle border-y border-subtle md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            {content.metrics.map((metric, index) => (
              <CapacityMetric
                key={metric.id}
                id={metric.id}
                label={metric.label}
                value={metric.formattedValue}
                unit={metric.unit}
                description={metric.description}
                scope={metric.scope}
                icon={metric.icon}
                variant="supporting"
                className={
                  index === 0
                    ? "py-6 md:py-8 md:pr-6 lg:pr-8"
                    : index === 1
                      ? "py-6 md:px-6 md:py-8 lg:px-8"
                      : "py-6 md:py-8 md:pl-6 lg:pl-8"
                }
              />
            ))}
          </StaggerReveal>

          {/* Editorial Footer Row: Placeholder Disclaimer + Section CTA */}
          <FadeIn
            direction="up"
            delay={0.12}
            className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <p className="text-supporting text-text-secondary">
              {content.disclaimer}
            </p>
            <Link
              href={content.cta.href}
              className="group inline-flex min-h-touch items-center justify-between gap-3 rounded-button text-button whitespace-nowrap text-forest transition-colors duration-200 hover:text-forest-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring sm:justify-start"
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
      </Container>
    </Section>
  );
}
