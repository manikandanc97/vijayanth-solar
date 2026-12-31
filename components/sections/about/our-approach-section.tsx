import { ClipboardList, Compass, HeartHandshake, Wrench } from "lucide-react";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type {
  AboutApproachContent,
  AboutApproachIconName,
} from "@/types/content";

export interface OurApproachSectionProps {
  content: AboutApproachContent;
}

function ApproachIcon({ icon }: { icon: AboutApproachIconName }) {
  switch (icon) {
    case "understand":
      return <ClipboardList className="h-5 w-5" strokeWidth={1.75} />;
    case "plan":
      return <Compass className="h-5 w-5" strokeWidth={1.75} />;
    case "develop":
      return <Wrench className="h-5 w-5" strokeWidth={1.75} />;
    case "support":
      return <HeartHandshake className="h-5 w-5" strokeWidth={1.75} />;
  }
}

/**
 * Section 06 — Our Approach ("From Vision to Renewable Energy.").
 * Responsive four-stage connected process layout:
 * horizontal energy-flow track on desktop (lg+) transitioning to a vertical timeline on mobile/tablet.
 */
export function OurApproachSection({ content }: OurApproachSectionProps) {
  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="default"
      aria-labelledby="our-approach-heading"
    >
      <Container>
        <div className="flex flex-col gap-10 lg:gap-14">
          <SectionHeading
            as="h2"
            id="our-approach-heading"
            eyebrow={content.eyebrow}
            title={content.heading}
            accent={content.headingAccent}
            description={content.description}
            layout="split"
            surface="light"
          />

          <StaggerReveal
            selector="li"
            stagger={MOTION_PRESETS.stagger.card}
            className="w-full"
          >
            <ol className="relative grid grid-cols-1 gap-8 lg:grid-cols-4 lg:gap-6">
              {content.stages.map((stage, index) => {
                const isLast = index === content.stages.length - 1;
                return (
                  <li
                    key={stage.id}
                    className="relative flex items-start gap-5 lg:flex-col lg:gap-6"
                  >
                    {/* Vertical connector (mobile / tablet) */}
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className="approach-connector-v pointer-events-none absolute top-14 -bottom-8 left-6 w-px lg:hidden"
                      />
                    ) : null}

                    {/* Icon Node + Horizontal Energy-Flow Connector (desktop) */}
                    <div className="relative flex shrink-0 items-center lg:w-full">
                      <span
                        aria-hidden="true"
                        className="relative z-10 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-forest bg-forest text-cream shadow-sm lg:h-14 lg:w-14"
                      >
                        <ApproachIcon icon={stage.icon} />
                      </span>

                      {!isLast ? (
                        <div
                          aria-hidden="true"
                          className="ml-4 hidden flex-1 items-center gap-1.5 lg:flex"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                          <span className="approach-connector-h h-0.5 w-full rounded-full" />
                        </div>
                      ) : null}
                    </div>

                    {/* Stage Copy */}
                    <div className="flex flex-col gap-2 pt-0.5 lg:pt-0">
                      <p className="inline-flex items-center gap-2 text-eyebrow text-heading-accent tabular-nums">
                        <span>STAGE {stage.number}</span>
                      </p>
                      <h3 className="text-feature-title font-display text-forest">
                        {stage.title}
                      </h3>
                      <p className="text-supporting text-pretty text-text-secondary">
                        {stage.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </StaggerReveal>
        </div>
      </Container>
    </Section>
  );
}
