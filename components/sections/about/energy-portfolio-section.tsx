import Image from "next/image";
import Link from "next/link";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type {
  AboutPortfolioContent,
  BusinessShowcaseIconName,
} from "@/types/content";

export interface EnergyPortfolioSectionProps {
  content: AboutPortfolioContent;
}

function PortfolioIcon({
  icon,
  className,
}: {
  icon: BusinessShowcaseIconName;
  className?: string;
}) {
  switch (icon) {
    case "solar":
      return <SolarPanelIcon className={className} />;
    case "wind":
      return <WindTurbineIcon className={className} />;
    case "power":
      return <PowerEnergyIcon className={className} />;
  }
}

/**
 * Section 04 — Our Energy Portfolio ("Three Energies. One Purpose.").
 * Three full-height editorial image panels with bottom dark-green scrims, contextual icons,
 * and Explore Business actions—distinct from the homepage interactive accordion.
 */
export function EnergyPortfolioSection({
  content,
}: EnergyPortfolioSectionProps) {
  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="default"
      aria-labelledby="energy-portfolio-heading"
    >
      <Container>
        <div className="flex flex-col gap-8 lg:gap-12">
          <SectionHeading
            as="h2"
            id="energy-portfolio-heading"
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
            className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6"
          >
            {content.items.map((item) => (
              <article
                key={item.id}
                className="group relative flex aspect-portfolio-panel flex-col justify-between overflow-hidden rounded-media border border-subtle bg-dark"
              >
                <RevealImage
                  direction="up"
                  className="absolute inset-0 h-full w-full"
                >
                  <ParallaxHoverImage>
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      quality={85}
                      sizes="(max-width: 767px) 100vw, (max-width: 1279px) 33vw, 405px"
                      className="object-cover"
                    />
                  </ParallaxHoverImage>
                </RevealImage>

                <div
                  aria-hidden="true"
                  className="portfolio-panel-overlay pointer-events-none absolute inset-0"
                />

                {/* Top Meta Row */}
                <div className="relative z-10 flex items-center justify-between gap-3 p-5 lg:p-6">
                  <span className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-dark/70 px-3 py-1 text-eyebrow text-cream">
                    <span className="text-coral tabular-nums">
                      {item.number}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream/25 bg-dark/75 text-coral"
                  >
                    <PortfolioIcon icon={item.icon} className="h-5 w-5" />
                  </span>
                </div>

                {/* Bottom Content Row */}
                <div className="relative z-10 flex flex-col gap-3 p-5 lg:p-6">
                  <h3 className="text-card-title font-display text-cream">
                    {item.title}
                  </h3>
                  <p className="text-supporting text-pretty text-text-inverse-muted">
                    {item.description}
                  </p>
                  <div className="pt-2">
                    <Button
                      asChild
                      variant="outline-light"
                      size="sm"
                      className="border-cream/55 hover:border-cream"
                    >
                      <Link href={item.ctaHref}>
                        <span>{item.ctaLabel}</span>
                        <SignatureArrowIcon className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </StaggerReveal>
        </div>
      </Container>
    </Section>
  );
}
