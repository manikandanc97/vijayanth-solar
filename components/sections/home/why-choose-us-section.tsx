import { LayoutGrid } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { TransmissionTowerIcon } from "@/components/icons/transmission-tower-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";
import type { WhyChooseUsContent, WhyChooseUsIconName } from "@/types/content";

export interface WhyChooseUsSectionProps {
  content: WhyChooseUsContent;
}

function WhyChooseUsFeatureIcon({
  icon,
  className,
}: {
  icon: WhyChooseUsIconName;
  className?: string;
}) {
  switch (icon) {
    case "solar":
      return <SolarPanelIcon className={cn("h-5 w-5", className)} />;
    case "portfolio":
      return (
        <LayoutGrid
          aria-hidden="true"
          strokeWidth={1.7}
          className={cn("h-5 w-5 shrink-0", className)}
        />
      );
    case "transmission":
      return <TransmissionTowerIcon className={cn("h-5 w-5", className)} />;
    case "wind":
      return <WindTurbineIcon className={cn("h-5 w-5", className)} />;
  }
}

/**
 * Section 07 — Why Choose Us ("The Cosmic Advantage").
 * Server Component reproducing the approved Google Stitch bento-grid redesign
 * (Home — Desktop `node_3455428337903841302`, Home — Mobile `node_11470006088512614007`).
 */
export function WhyChooseUsSection({ content }: WhyChooseUsSectionProps) {
  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="compact"
      aria-labelledby="why-choose-us-heading"
      className="rounded-none"
    >
      <Container>
        <div className="flex flex-col gap-6 lg:gap-8">
          {/* Editorial Split Header */}
          <SectionHeading
            as="h2"
            id="why-choose-us-heading"
            eyebrow={content.eyebrow}
            title={content.heading}
            accent={content.headingAccent}
            description={content.description}
            layout="split"
            surface="light"
          />

          {/* 3-Column Asymmetric Bento Grid: Left Image (2 Rows on lg+) + Right 2x2 Feature Cards */}
          <StaggerReveal
            selector="article"
            stagger={MOTION_PRESETS.stagger.card}
            className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2 lg:gap-4"
          >
            {/* Left Column (Row Span 2 on lg+): Renewable Energy Photograph + Purpose Caption */}
            <div
              data-bento-item="feature-image"
              className="group flex flex-col overflow-hidden rounded-card bg-forest sm:col-span-2 lg:col-span-1 lg:row-span-2 lg:min-h-96"
            >
              <RevealImage
                direction="left"
                className="flex flex-1 flex-col bg-muted"
              >
                <ParallaxHoverImage>
                  <ResponsiveImage
                    src={content.image.src}
                    alt={content.image.alt}
                    fill
                    sizes="(max-width: 1023px) 100vw, (max-width: 1279px) 34vw, 410px"
                    frameClassName="aspect-project-card w-full rounded-none bg-muted lg:aspect-auto lg:h-full lg:min-h-0 lg:flex-1"
                    className="object-cover"
                  />
                </ParallaxHoverImage>
              </RevealImage>
              <div className="flex shrink-0 items-center justify-between gap-3 bg-forest p-4">
                <div className="flex flex-col gap-1">
                  <p className="inline-flex items-center gap-2 text-eyebrow text-cream">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2 w-2 shrink-0 rounded-full bg-coral"
                    />
                    {content.statementPanel.label}
                  </p>
                  <p className="text-feature-title font-display font-semibold text-cream">
                    {content.statementPanel.title}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dark text-coral"
                >
                  <SolarPanelIcon className="h-5 w-5" />
                </span>
              </div>
            </div>

            {/* Right 2x2 Feature Cards: Muted Cream by default, Forest Green on hover */}
            {content.features.map((feature) => (
              <article
                key={feature.id}
                data-bento-item={feature.id}
                data-value-id={feature.id}
                data-value-order={feature.order}
                className="group flex flex-col justify-between gap-3 rounded-card border border-subtle bg-muted p-4 text-forest transition-colors duration-200 hover:border-forest hover:bg-forest motion-reduce:transition-none lg:gap-4 lg:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="text-eyebrow text-text-secondary tabular-nums transition-colors duration-200 group-hover:text-text-inverse-muted motion-reduce:transition-none"
                  >
                    {feature.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-subtle bg-cream text-forest transition-colors duration-200 group-hover:border-dark group-hover:bg-dark group-hover:text-coral motion-reduce:transition-none lg:h-10 lg:w-10"
                  >
                    <WhyChooseUsFeatureIcon
                      icon={feature.icon}
                      className={cn(
                        "h-4.5 w-4.5 lg:h-5 lg:w-5",
                        feature.icon === "wind" &&
                          "transition-transform duration-500 ease-out group-hover:rotate-45 motion-reduce:transition-none",
                      )}
                    />
                  </span>
                </div>

                <div className="flex flex-col gap-1 lg:gap-2">
                  <h3 className="text-feature-title font-display font-semibold text-forest transition-colors duration-200 group-hover:text-cream motion-reduce:transition-none">
                    {feature.title}
                  </h3>
                  <p className="text-body text-pretty text-text-secondary transition-colors duration-200 group-hover:text-text-inverse-muted motion-reduce:transition-none">
                    {feature.description}
                  </p>
                </div>
              </article>
            ))}
          </StaggerReveal>

          {/* Section CTA */}
          <FadeIn
            direction="up"
            delay={0.12}
            className="flex items-center sm:justify-end"
          >
            <Link
              href={content.cta.href}
              className="group inline-flex min-h-touch w-full items-center justify-between gap-3 rounded-button text-button whitespace-nowrap text-forest transition-colors duration-200 hover:text-forest-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring sm:w-auto sm:justify-start"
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
