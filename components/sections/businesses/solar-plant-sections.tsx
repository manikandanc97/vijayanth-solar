import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import { FadeIn } from "@/components/animations/fade-in";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { SolarGridPattern } from "@/components/patterns/solar-grid-pattern";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type {
  BusinessProcessStep,
  SolarPlantPageContent,
} from "@/types/content";

function SolarStepIcon({ icon }: { icon: BusinessProcessStep["icon"] }) {
  switch (icon) {
    case "assess":
      return <ClipboardCheck className="h-5 w-5" strokeWidth={1.75} />;
    case "plan":
      return <Compass className="h-5 w-5" strokeWidth={1.75} />;
    case "develop":
      return <Wrench className="h-5 w-5" strokeWidth={1.75} />;
    default:
      return <Activity className="h-5 w-5" strokeWidth={1.75} />;
  }
}

export function SolarOverviewSection({
  content,
}: {
  content: SolarPlantPageContent["overview"];
}) {
  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
    >
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <SectionHeading
              as="h2"
              id={`${content.id}-heading`}
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              layout="left"
              surface="light"
            />

            <FadeIn direction="up" delay={0.12} className="flex flex-col gap-4">
              {content.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-body text-pretty text-text-secondary"
                >
                  {paragraph}
                </p>
              ))}
            </FadeIn>

            <FadeIn
              direction="up"
              delay={0.18}
              className="rounded-card border border-subtle bg-muted p-5 lg:p-6"
            >
              <ul className="flex flex-col gap-3">
                {content.keyPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-supporting font-medium text-forest"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 h-4.5 w-4.5 shrink-0 text-heading-accent"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </FadeIn>
          </div>

          <div className="relative min-h-80 overflow-hidden rounded-media border border-subtle bg-muted lg:col-span-6">
            <RevealImage
              direction="right"
              className="absolute inset-0 h-full w-full"
            >
              <ParallaxHoverImage>
                <Image
                  src={content.image.src}
                  alt={content.image.alt}
                  fill
                  quality={85}
                  sizes="(max-width: 1023px) 100vw, 600px"
                  className="object-cover"
                />
              </ParallaxHoverImage>
            </RevealImage>
          </div>
        </div>
      </Container>
    </Section>
  );
}

export function SolarSolutionsSection({
  content,
}: {
  content: SolarPlantPageContent["solutions"];
}) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
    >
      <Container>
        <div className="flex flex-col gap-10 lg:gap-14">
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

          <div className="flex flex-col gap-10 lg:gap-14">
            {content.items.map((item, index) => {
              const isReversed = index % 2 === 1;
              return (
                <article
                  key={item.id}
                  className="grid grid-cols-1 gap-6 border-t border-subtle pt-8 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pt-10"
                >
                  <div
                    className={
                      isReversed
                        ? "relative aspect-project-card overflow-hidden rounded-media border border-subtle bg-cream lg:order-2 lg:col-span-6"
                        : "relative aspect-project-card overflow-hidden rounded-media border border-subtle bg-cream lg:col-span-6"
                    }
                  >
                    <RevealImage
                      direction={isReversed ? "right" : "left"}
                      className="absolute inset-0 h-full w-full"
                    >
                      <ParallaxHoverImage>
                        <Image
                          src={item.image.src}
                          alt={item.image.alt}
                          fill
                          quality={85}
                          sizes="(max-width: 1023px) 100vw, 580px"
                          className="object-cover"
                        />
                      </ParallaxHoverImage>
                    </RevealImage>
                  </div>

                  <div
                    className={
                      isReversed
                        ? "flex flex-col gap-4 lg:order-1 lg:col-span-6"
                        : "flex flex-col gap-4 lg:col-span-6"
                    }
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-display text-sm font-bold text-forest tabular-nums">
                        {item.number}
                      </span>
                      <span aria-hidden="true" className="h-px w-8 bg-coral" />
                      <span className="text-eyebrow text-text-secondary">
                        {item.tag}
                      </span>
                    </div>

                    <h3 className="text-heading-3 font-display text-forest">
                      {item.title}
                    </h3>

                    <p className="text-body text-pretty text-text-secondary">
                      {item.description}
                    </p>

                    <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2">
                      {item.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="inline-flex items-center gap-2 text-supporting font-medium text-forest"
                        >
                          <SolarPanelIcon className="h-4 w-4 text-heading-accent" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
}

export function SolarProcessSection({
  content,
}: {
  content: SolarPlantPageContent["process"];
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
            selector="li"
            stagger={MOTION_PRESETS.stagger.card}
            className="w-full"
          >
            <ol className="relative grid grid-cols-1 gap-8 lg:grid-cols-4 lg:gap-6">
              {content.steps.map((step, index) => {
                const isLast = index === content.steps.length - 1;
                return (
                  <li
                    key={step.id}
                    className="relative flex items-start gap-5 lg:flex-col lg:gap-5"
                  >
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className="approach-connector-v pointer-events-none absolute top-14 -bottom-8 left-6 w-px lg:hidden"
                      />
                    ) : null}

                    <div className="relative flex shrink-0 items-center lg:w-full">
                      <span
                        aria-hidden="true"
                        className="relative z-10 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-coral lg:h-14 lg:w-14"
                      >
                        <SolarStepIcon icon={step.icon} />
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

                    <div className="flex flex-col gap-2">
                      <p className="text-eyebrow text-forest tabular-nums">
                        STEP {step.number}
                      </p>
                      <h3 className="text-feature-title font-display text-forest">
                        {step.title}
                      </h3>
                      <p className="text-supporting text-pretty text-text-secondary">
                        {step.description}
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

export function SolarBenefitsSection({
  content,
}: {
  content: SolarPlantPageContent["benefits"];
}) {
  return (
    <Section
      id={content.id}
      surface="forest"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
      className="overflow-hidden"
    >
      <SolarGridPattern variant="dark" className="opacity-45" />
      <Container className="relative z-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-5">
            <SectionHeading
              as="h2"
              id={`${content.id}-heading`}
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="left"
              surface="dark"
            />
          </div>

          <StaggerReveal
            selector="article"
            stagger={MOTION_PRESETS.stagger.card}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7 lg:gap-5"
          >
            {content.items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col gap-3 rounded-card border border-border-dark bg-dark/70 p-6"
              >
                <span className="font-display text-sm font-bold text-coral tabular-nums">
                  {item.number}
                </span>
                <h3 className="text-feature-title font-display text-cream">
                  {item.title}
                </h3>
                <p className="text-supporting text-pretty text-text-inverse-muted">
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
