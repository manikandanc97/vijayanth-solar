import Image from "next/image";
import Link from "next/link";
import { CountUp } from "@/components/animations/count-up";
import { FadeIn } from "@/components/animations/fade-in";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { AboutContent, AboutFeatureIconName } from "@/types/content";

export interface AboutSectionProps {
  content: AboutContent;
}

function AboutFeatureIcon({ icon }: { icon: AboutFeatureIconName }) {
  if (icon === "solar") {
    return <SolarPanelIcon className="h-4.5 w-4.5 lg:h-5 lg:w-5" />;
  }
  return <PowerEnergyIcon className="h-4.5 w-4.5 lg:h-5 lg:w-5" />;
}

/**
 * Section 03 — About Our Company.
 * Server Component reproducing the approved Google Stitch asymmetric layout
 * (Home — Desktop `node_3455428337903841302`, Home — Mobile `node_11470006088512614007`).
 *
 * Uses default `variant="coral"` (#FF7867 bg / #174D35 text & icon) on the primary CTA button.
 * Known contrast limitation (3.78:1 default, 3.17:1 hover — below 4.5:1 normal text) is documented in docs/DESIGN.md; `coral-accessible` (#B53D2F, 5.20:1) is retained as an optional alternative.
 */
export function AboutSection({ content }: AboutSectionProps) {
  const {
    circularBadge,
    highlight,
    images,
    features,
    primaryCta,
    secondaryCta,
  } = content;

  return (
    <Section
      id="about"
      surface="cream"
      spacing="default"
      aria-labelledby="about-heading"
      className="rounded-none"
    >
      <Container>
        <div className="grid grid-cols-1 gap-8 md:gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Column: Overlapping Portrait-Image Collage + Circular Badge + 03 Highlight */}
          <div className="relative min-h-about-collage w-full md:mx-auto md:max-w-xl lg:col-span-6 lg:mx-0 lg:max-w-none">
            {/* Image 01: Upper Left Portrait Photograph */}
            <RevealImage
              direction="left"
              className="absolute about-image-primary z-10 rounded-card bg-muted"
            >
              <ParallaxHoverImage>
                <Image
                  src={images.primary.src}
                  alt={images.primary.alt}
                  fill
                  quality={85}
                  sizes="(max-width: 767px) 56vw, (max-width: 1023px) 325px, 340px"
                  className="object-cover"
                />
              </ParallaxHoverImage>
            </RevealImage>

            {/* Circular Energy-Themed Brand CTA in Upper-Right Negative Space */}
            <FadeIn
              direction="none"
              scale={0.88}
              delay={0.14}
              className="absolute about-badge-position z-30"
            >
              <Link
                href={circularBadge.href}
                aria-label={circularBadge.ariaLabel}
                className="group flex about-badge-cta items-center justify-center rounded-full bg-coral shadow-sm transition-transform duration-200 hover:scale-105 hover:bg-coral-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <svg
                  viewBox="0 0 120 120"
                  className="animate-spin-slow h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <path
                      id="about-circle-text-path"
                      d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
                    />
                  </defs>
                  <text className="about-circular-text">
                    <textPath href="#about-circle-text-path" startOffset="0%">
                      {circularBadge.ringText}
                    </textPath>
                  </text>
                </svg>
                <span
                  className="absolute inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest text-cream transition-transform duration-200 group-hover:scale-95 md:h-11 md:w-11 lg:h-12 lg:w-12"
                  aria-hidden="true"
                >
                  <PowerEnergyIcon className="h-4.5 w-4.5 lg:h-5 lg:w-5" />
                </span>
              </Link>
            </FadeIn>

            {/* Image 02: Lower Right Overlapping Tall Portrait Photograph */}
            <RevealImage
              direction="right"
              delay={0.08}
              className="absolute about-image-secondary z-20 rounded-card bg-muted ring-4 ring-cream"
            >
              <ParallaxHoverImage>
                <Image
                  src={images.secondary.src}
                  alt={images.secondary.alt}
                  fill
                  quality={85}
                  sizes="(max-width: 767px) 55vw, (max-width: 1023px) 320px, 335px"
                  className="object-cover"
                />
              </ParallaxHoverImage>
            </RevealImage>

            {/* Numerical Highlight Block: Below Upper-Left Image, Beside Lower-Right Image */}
            <FadeIn
              direction="up"
              distance={MOTION_PRESETS.distance.subtle}
              duration={MOTION_PRESETS.duration.fade}
              delay={0.14}
              animateOpacity={false}
              start="top 92%"
              className="absolute about-highlight-card z-30 flex flex-col justify-between gap-2 rounded-card bg-forest p-3 md:p-5 lg:gap-3 lg:p-6"
            >
              <CountUp
                value={highlight.count}
                delay={0.2}
                start="top 92%"
                className="font-display text-4xl leading-none font-bold text-cream tabular-nums md:text-5xl lg:text-6xl"
              />
              <div className="flex flex-col gap-1.5 lg:gap-2">
                <span className="font-sans text-xs leading-snug font-medium text-cream lg:text-sm">
                  {highlight.label}
                </span>
                {highlight.tags && highlight.tags.length > 0 ? (
                  <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-eyebrow text-text-inverse-muted">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                      aria-hidden="true"
                    />
                    <span>{highlight.tags.join(" • ")}</span>
                  </p>
                ) : null}
              </div>
            </FadeIn>
          </div>

          {/* Right Column (~52%): Editorial Company Introduction */}
          <div className="flex flex-col gap-5 lg:col-span-6 lg:gap-6">
            <SectionHeading
              as="h2"
              eyebrow={content.eyebrow}
              title={content.heading}
              accent={content.headingAccent}
              description={content.description}
              layout="left"
              surface="light"
              id="about-heading"
            />

            {/* Integrated Feature Rows + Supporting Renewable Energy Photograph */}
            <div className="flex flex-col gap-6 pt-2 md:flex-row md:items-start md:justify-between">
              <StaggerReveal
                selector="li"
                stagger={MOTION_PRESETS.stagger.card}
                className="flex-1"
              >
                <ul className="flex flex-col divide-y divide-subtle">
                  {features.map((feature, index) => (
                    <li
                      key={feature.id}
                      className={
                        index === 0
                          ? "flex items-start gap-4 pb-5"
                          : "flex items-start gap-4 pt-5"
                      }
                    >
                      <span
                        className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-cream lg:h-11 lg:w-11"
                        aria-hidden="true"
                      >
                        <AboutFeatureIcon icon={feature.icon} />
                      </span>
                      <div className="flex flex-col gap-1">
                        <h3 className="text-feature-title text-forest">
                          {feature.title}
                        </h3>
                        <p className="text-body text-pretty text-dark">
                          {feature.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </StaggerReveal>

              <RevealImage
                direction="left"
                delay={0.18}
                className="relative about-thumbnail shrink-0 rounded-md bg-muted"
              >
                <ParallaxHoverImage>
                  <Image
                    src={images.supporting.src}
                    alt={images.supporting.alt}
                    fill
                    quality={85}
                    sizes="(max-width: 767px) 100vw, (max-width: 1023px) 192px, 155px"
                    className="object-cover"
                  />
                </ParallaxHoverImage>
              </RevealImage>
            </div>

            {/* Bottom CTA Area */}
            <FadeIn
              direction="up"
              delay={0.15}
              className="flex flex-col gap-3 border-t border-subtle pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6 lg:pt-6"
            >
              <Button
                asChild
                variant="coral"
                className="group w-full sm:w-auto"
              >
                <Link href={primaryCta.href}>
                  <span>{primaryCta.label}</span>
                  <SignatureArrowIcon className="h-4.5 w-4.5" />
                </Link>
              </Button>

              <Link
                href={secondaryCta.href}
                className="group inline-flex min-h-touch w-full items-center justify-center gap-3 rounded-button text-button font-sans text-forest transition-colors duration-200 hover:text-forest-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:w-auto sm:justify-start"
              >
                <span>{secondaryCta.label}</span>
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-forest text-forest transition-colors duration-200 group-hover:bg-forest group-hover:text-cream"
                  aria-hidden="true"
                >
                  <SignatureArrowIcon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            </FadeIn>
          </div>
        </div>
      </Container>
    </Section>
  );
}
