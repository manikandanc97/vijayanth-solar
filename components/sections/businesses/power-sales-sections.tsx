import {
  Building2,
  ClipboardList,
  Compass,
  Mail,
  MessageSquare,
  PhoneCall,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { TransmissionTowerIcon } from "@/components/icons/transmission-tower-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { SolarGridPattern } from "@/components/patterns/solar-grid-pattern";
import { Button } from "@/components/ui/button";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type {
  BusinessProcessStep,
  PowerFlowNode,
  PowerSalesPageContent,
} from "@/types/content";

function FlowNodeIcon({ id }: { id: PowerFlowNode["id"] }) {
  switch (id) {
    case "generation":
      return <SolarPanelIcon className="h-6 w-6 text-coral" />;
    case "grid":
      return <TransmissionTowerIcon className="h-6 w-6 text-coral" />;
    case "consumers":
      return (
        <Building2
          aria-hidden="true"
          className="h-6 w-6 text-coral"
          strokeWidth={1.75}
        />
      );
  }
}

function EnquiryStepIcon({ icon }: { icon: BusinessProcessStep["icon"] }) {
  switch (icon) {
    case "assess":
      return <ClipboardList className="h-5 w-5" strokeWidth={1.75} />;
    case "plan":
      return <Compass className="h-5 w-5" strokeWidth={1.75} />;
    case "discuss":
      return <MessageSquare className="h-5 w-5" strokeWidth={1.75} />;
    default:
      return <PhoneCall className="h-5 w-5" strokeWidth={1.75} />;
  }
}

export function PowerOverviewSection({
  content,
}: {
  content: PowerSalesPageContent["overview"];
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
          <div className="relative min-h-80 overflow-hidden rounded-media border border-subtle bg-muted lg:col-span-5">
            <RevealImage
              direction="left"
              className="absolute inset-0 h-full w-full"
            >
              <ParallaxHoverImage>
                <Image
                  src={content.image.src}
                  alt={content.image.alt}
                  fill
                  quality={85}
                  sizes="(max-width: 1023px) 100vw, 500px"
                  className="object-cover"
                />
              </ParallaxHoverImage>
            </RevealImage>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:col-span-7">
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
              className="flex items-start gap-4 rounded-card border border-subtle bg-muted p-5 lg:p-6"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-coral"
              >
                <PowerEnergyIcon className="h-5 w-5" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="text-eyebrow text-forest">
                  {content.summaryLabel}
                </p>
                <p className="text-supporting text-pretty text-text-secondary">
                  {content.summaryText}
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </Container>
    </Section>
  );
}

export function PowerFlowSection({
  content,
}: {
  content: PowerSalesPageContent["energyFlow"];
}) {
  return (
    <Section
      id={content.id}
      surface="dark"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
      className="overflow-hidden"
    >
      <SolarGridPattern variant="dark" className="opacity-40" />
      <Container className="relative z-10">
        <div className="flex flex-col gap-10 lg:gap-12">
          <SectionHeading
            as="h2"
            id={`${content.id}-heading`}
            eyebrow={content.eyebrow}
            title={content.heading}
            accent={content.headingAccent}
            description={content.description}
            layout="center"
            surface="dark"
          />

          <StaggerReveal
            selector="li"
            stagger={MOTION_PRESETS.stagger.card}
            className="w-full"
          >
            <ol className="relative grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
              {content.nodes.map((node, index) => {
                const isLast = index === content.nodes.length - 1;
                return (
                  <li
                    key={node.id}
                    className="relative flex flex-col gap-4 rounded-media border border-border-dark bg-forest/70 p-6 lg:p-8"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border-dark bg-dark"
                      >
                        <FlowNodeIcon id={node.id} />
                      </span>
                      <span className="font-display text-sm font-bold text-coral tabular-nums">
                        {node.number}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <p className="text-eyebrow text-text-inverse-muted">
                        {node.subtitle}
                      </p>
                      <h3 className="text-card-title font-display text-cream">
                        {node.title}
                      </h3>
                    </div>

                    <p className="text-supporting text-pretty text-text-inverse-muted">
                      {node.description}
                    </p>

                    {/* Conceptual animated energy-flow connector on desktop */}
                    {!isLast ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 40 16"
                        fill="none"
                        className="pointer-events-none absolute top-1/2 -right-9 hidden h-4 w-10 -translate-y-1/2 lg:block"
                      >
                        <line
                          x1="2"
                          y1="8"
                          x2="34"
                          y2="8"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          className="energy-flow-line text-coral"
                        />
                        <path
                          d="M29 3L35 8L29 13"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-coral"
                        />
                      </svg>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </StaggerReveal>

          <p className="mx-auto max-w-2xl text-center text-supporting text-cream/75">
            {content.disclaimer}
          </p>
        </div>
      </Container>
    </Section>
  );
}

export function PowerWhoWeServeSection({
  content,
}: {
  content: PowerSalesPageContent["whoWeServe"];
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
            layout="split"
            surface="light"
          />

          <StaggerReveal
            selector="article"
            stagger={MOTION_PRESETS.stagger.card}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8"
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
                      sizes="(max-width: 639px) 100vw, 590px"
                      className="object-cover"
                    />
                  </ParallaxHoverImage>
                </RevealImage>

                <div className="flex flex-1 flex-col gap-2.5 p-6">
                  <p className="inline-flex items-center gap-2 text-eyebrow text-text-secondary">
                    <span
                      aria-hidden="true"
                      className="inline-block h-1.5 w-1.5 rounded-full bg-coral"
                    />
                    {item.label}
                  </p>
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

export function PowerBenefitsSection({
  content,
}: {
  content: PowerSalesPageContent["benefits"];
}) {
  return (
    <Section
      id={content.id}
      surface="muted"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
    >
      <Container>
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
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6 lg:py-6"
                >
                  <div className="flex items-center gap-3 sm:col-span-5">
                    <span className="font-display text-sm font-bold text-forest tabular-nums">
                      {item.number}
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

export function PowerEnquiryProcessSection({
  content,
}: {
  content: PowerSalesPageContent["enquiryProcess"];
}) {
  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="default"
      aria-labelledby={`${content.id}-heading`}
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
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

            <FadeIn
              direction="up"
              distance={MOTION_PRESETS.distance.subtle}
              delay={0.14}
            >
              <Button asChild variant="coral" className="w-full sm:w-auto">
                <Link href={content.cta.href}>
                  <Mail className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span>{content.cta.label}</span>
                </Link>
              </Button>
            </FadeIn>
          </div>

          <StaggerReveal
            selector="li"
            stagger={MOTION_PRESETS.stagger.card}
            className="lg:col-span-7"
          >
            <ol className="relative flex flex-col gap-7">
              {content.steps.map((step, index) => {
                const isLast = index === content.steps.length - 1;
                return (
                  <li key={step.id} className="relative flex items-start gap-5">
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className="approach-connector-v pointer-events-none absolute top-14 -bottom-7 left-6 w-px"
                      />
                    ) : null}

                    <span
                      aria-hidden="true"
                      className="relative z-10 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-coral"
                    >
                      <EnquiryStepIcon icon={step.icon} />
                    </span>

                    <div className="flex flex-col gap-1.5 pt-0.5">
                      <p className="text-eyebrow text-forest tabular-nums">
                        STEP {step.number}
                      </p>
                      <h3 className="text-feature-title font-display text-forest">
                        {step.title}
                      </h3>
                      <p className="text-body text-pretty text-text-secondary">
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
