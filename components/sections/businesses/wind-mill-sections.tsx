import Image from "next/image";
import { FadeIn } from "@/components/animations/fade-in";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { SolarGridPattern } from "@/components/patterns/solar-grid-pattern";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { WindMillPageContent } from "@/types/content";

/**
 * Minimal, technically grounded single-tower three-blade wind turbine illustration
 * using only semantic brand tokens (`currentColor`, `text-forest`, `text-coral`).
 */
function WindTurbineDiagram() {
  return (
    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-media border border-border-dark bg-dark p-6 text-cream">
      <SolarGridPattern variant="dark" className="opacity-35" />

      <svg
        viewBox="0 0 300 300"
        fill="none"
        role="img"
        aria-label="Illustration of a single-tower, three-blade wind turbine generating electricity and connecting to the grid"
        className="relative z-10 h-full w-full max-w-sm"
      >
        {/* Subtle wind airflow reference arcs */}
        <path
          d="M28 84H88M18 112H72M36 140H78"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="text-cream/25"
        />

        {/* Ground line + underground cable path leading to grid indicator */}
        <line
          x1="28"
          y1="258"
          x2="272"
          y2="258"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="text-cream/30"
        />
        <path
          d="M150 258V276H246V258"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="energy-flow-line text-coral"
        />
        <circle
          cx="246"
          cy="244"
          r="7"
          className="fill-coral/20 stroke-coral"
          strokeWidth="1.5"
        />
        <circle cx="246" cy="244" r="2.5" className="fill-coral" />

        {/* Single tapered central tower */}
        <path d="M144.5 118L137 258H163L155.5 118Z" className="fill-cream" />

        {/* Rotating 3-blade aerodynamic rotor anchored at hub (150, 118) */}
        <g className="wind-diagram-rotor">
          {[0, 120, 240].map((angle) => (
            <path
              key={angle}
              d="M146.5 112C142.5 84 143 44 148.8 18C149.3 15.5 150.7 15.5 151.2 18C156.5 44 157.5 84 153.5 112Z"
              transform={`rotate(${angle} 150 118)`}
              className="fill-cream"
            />
          ))}
        </g>

        {/* Central hub */}
        <circle cx="150" cy="118" r="7.5" className="fill-coral" />
        <circle cx="150" cy="118" r="3" className="fill-dark" />

        {/* Callout marker dots */}
        <circle cx="150" cy="34" r="3.5" className="fill-coral" />
        <circle cx="84" cy="154" r="3.5" className="fill-coral" />
        <circle cx="176" cy="118" r="3.5" className="fill-coral" />
      </svg>
    </div>
  );
}

export function WindOverviewSection({
  content,
}: {
  content: WindMillPageContent["overview"];
}) {
  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
    >
      <Container>
        <div className="flex flex-col overflow-hidden rounded-media border border-subtle bg-forest shadow-floating">
          <div className="relative aspect-project-card w-full overflow-hidden bg-dark lg:max-h-96">
            <RevealImage
              direction="up"
              className="absolute inset-0 h-full w-full"
            >
              <ParallaxHoverImage>
                <Image
                  src={content.image.src}
                  alt={content.image.alt}
                  fill
                  quality={85}
                  sizes="(max-width: 1280px) 100vw, 1216px"
                  className="object-cover"
                />
              </ParallaxHoverImage>
            </RevealImage>
          </div>

          <div className="relative overflow-hidden p-7 text-cream md:p-10 lg:p-12">
            <SolarGridPattern variant="dark" className="opacity-40" />
            <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
              <div className="lg:col-span-5">
                <SectionHeading
                  as="h2"
                  id={`${content.id}-heading`}
                  eyebrow={content.eyebrow}
                  title={content.heading}
                  accent={content.headingAccent}
                  layout="left"
                  surface="dark"
                />
              </div>

              <FadeIn
                direction="up"
                delay={0.12}
                className="flex flex-col gap-4 lg:col-span-7"
              >
                {content.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-body text-pretty text-text-inverse-muted"
                  >
                    {paragraph}
                  </p>
                ))}
                <p className="mt-2 border-t border-border-dark pt-4 text-supporting text-cream/80">
                  {content.note}
                </p>
              </FadeIn>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

export function WindHowItWorksSection({
  content,
}: {
  content: WindMillPageContent["howItWorks"];
}) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
    >
      <Container>
        <div className="flex flex-col gap-10 lg:gap-12">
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

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <FadeIn direction="up" className="lg:col-span-5">
              <WindTurbineDiagram />
            </FadeIn>

            <StaggerReveal
              selector="li"
              stagger={MOTION_PRESETS.stagger.card}
              className="lg:col-span-7"
            >
              <ol className="flex flex-col divide-y divide-subtle border-y border-subtle">
                {content.stages.map((stage) => (
                  <li
                    key={stage.id}
                    className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6 lg:py-6"
                  >
                    <div className="flex items-center gap-3 sm:col-span-5">
                      <span className="font-display text-sm font-bold text-forest tabular-nums">
                        {stage.number}
                      </span>
                      <h3 className="text-feature-title font-display text-forest">
                        {stage.title}
                      </h3>
                    </div>
                    <p className="text-body text-pretty text-text-secondary sm:col-span-7">
                      {stage.description}
                    </p>
                  </li>
                ))}
              </ol>
            </StaggerReveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}

export function WindInfrastructureSection({
  content,
}: {
  content: WindMillPageContent["infrastructure"];
}) {
  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
    >
      <Container>
        <div className="flex flex-col gap-10 lg:gap-12">
          <SectionHeading
            as="h2"
            id={`${content.id}-heading`}
            eyebrow={content.eyebrow}
            title={content.heading}
            accent={content.headingAccent}
            description={content.description}
            layout="center"
            surface="light"
          />

          <StaggerReveal
            selector="article"
            stagger={MOTION_PRESETS.stagger.card}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8"
          >
            {content.items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-media border border-subtle bg-surface-white"
              >
                <RevealImage
                  direction="up"
                  className="relative aspect-project-card w-full bg-muted"
                >
                  <ParallaxHoverImage>
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      quality={85}
                      sizes="(max-width: 767px) 100vw, 590px"
                      className="object-cover"
                    />
                  </ParallaxHoverImage>
                </RevealImage>

                <div className="flex flex-1 flex-col gap-3 p-6 lg:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-eyebrow text-text-secondary">
                      <span className="mr-2 font-semibold text-forest tabular-nums">
                        {item.number}
                      </span>
                      {item.label}
                    </span>
                    <WindTurbineIcon className="h-4.5 w-4.5 text-forest" />
                  </div>
                  <h3 className="text-card-title font-display text-forest">
                    {item.title}
                  </h3>
                  <p className="text-body text-pretty text-text-secondary">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </StaggerReveal>
        </div>
      </Container>
    </Section>
  );
}

export function WindAdvantagesSection({
  content,
}: {
  content: WindMillPageContent["advantages"];
}) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
    >
      <Container>
        <div className="flex flex-col gap-10 lg:gap-12">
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
            selector="article"
            stagger={MOTION_PRESETS.stagger.card}
            className="grid grid-cols-1 gap-x-8 gap-y-8 border-t border-subtle pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:pt-10"
          >
            {content.items.map((item) => (
              <article key={item.id} className="flex flex-col gap-3">
                <span className="font-display text-3xl font-bold text-coral-accessible tabular-nums">
                  {item.number}
                </span>
                <h3 className="text-feature-title font-display text-forest">
                  {item.title}
                </h3>
                <p className="text-supporting text-pretty text-text-secondary">
                  {item.description}
                </p>
              </article>
            ))}
          </StaggerReveal>
        </div>
      </Container>
    </Section>
  );
}
