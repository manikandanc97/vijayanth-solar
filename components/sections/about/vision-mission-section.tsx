import { Compass, Eye } from "lucide-react";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { SolarGridPattern } from "@/components/patterns/solar-grid-pattern";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { AboutVisionMissionContent } from "@/types/content";

export interface VisionMissionSectionProps {
  content: AboutVisionMissionContent;
}

/**
 * Section 03 — Vision & Mission.
 * Contrasting split composition on Muted Cream combining a Forest Green Vision surface
 * and a Cream Mission surface, each with subtle photovoltaic grid patterns and balanced proportions.
 */
export function VisionMissionSection({ content }: VisionMissionSectionProps) {
  const { vision, mission } = content;

  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="default"
      aria-labelledby="vision-mission-heading"
    >
      <Container>
        <div className="flex flex-col gap-8 lg:gap-12">
          <SectionHeading
            as="h2"
            id="vision-mission-heading"
            eyebrow={content.eyebrow}
            title={content.heading}
            accent={content.headingAccent}
            layout="center"
            surface="light"
          />

          <StaggerReveal
            selector="article"
            stagger={MOTION_PRESETS.stagger.card}
            className="grid grid-cols-1 overflow-hidden rounded-media border border-subtle shadow-card lg:grid-cols-2"
          >
            {/* Vision Panel — Forest Green Surface */}
            <article className="relative flex flex-col justify-between gap-8 overflow-hidden bg-forest p-7 text-cream md:p-9 lg:p-11">
              <SolarGridPattern variant="dark" className="opacity-60" />

              <div className="relative z-10 flex flex-col gap-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="inline-flex items-center gap-2 text-eyebrow text-cream">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2 w-2 shrink-0 rounded-full bg-coral"
                    />
                    {vision.label}
                  </p>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border-dark bg-dark text-coral"
                  >
                    <Eye className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                </div>

                <h3 className="text-heading-3 font-display text-balance text-cream">
                  {vision.title}
                </h3>

                <p className="text-body text-pretty text-text-inverse-muted">
                  {vision.description}
                </p>
              </div>

              <ul className="relative z-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-border-dark pt-5">
                {vision.pillars.map((pillar) => (
                  <li
                    key={pillar}
                    className="inline-flex items-center gap-2 text-supporting text-cream/90"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                    />
                    <span>{pillar}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Mission Panel — Cream Surface */}
            <article className="relative flex flex-col justify-between gap-8 overflow-hidden border-t border-subtle bg-cream p-7 text-forest md:p-9 lg:border-t-0 lg:border-l lg:p-11">
              <SolarGridPattern variant="light" className="opacity-70" />

              <div className="relative z-10 flex flex-col gap-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="inline-flex items-center gap-2 text-eyebrow text-text-secondary">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2 w-2 shrink-0 rounded-full bg-coral"
                    />
                    {mission.label}
                  </p>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-subtle bg-muted text-forest"
                  >
                    <Compass className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                </div>

                <h3 className="text-heading-3 font-display text-balance text-forest">
                  {mission.title}
                </h3>

                <p className="text-body text-pretty text-text-secondary">
                  {mission.description}
                </p>
              </div>

              <ul className="relative z-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-subtle pt-5">
                {mission.pillars.map((pillar) => (
                  <li
                    key={pillar}
                    className="inline-flex items-center gap-2 text-supporting font-medium text-forest"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-heading-accent"
                    />
                    <span>{pillar}</span>
                  </li>
                ))}
              </ul>
            </article>
          </StaggerReveal>
        </div>
      </Container>
    </Section>
  );
}
