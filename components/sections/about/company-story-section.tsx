import Image from "next/image";
import { CountUp } from "@/components/animations/count-up";
import { FadeIn } from "@/components/animations/fade-in";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { AboutStoryContent } from "@/types/content";

export interface CompanyStorySectionProps {
  content: AboutStoryContent;
}

const AREA_ICONS = [SolarPanelIcon, WindTurbineIcon, PowerEnergyIcon] as const;

/**
 * Section 02 — Our Company Story.
 * Asymmetric editorial two-column composition distinct from the homepage overlapping collage:
 * left column carries the story narrative and integrated "03 Renewable Energy Business Areas"
 * dark forest highlight band; right column pairs a tall primary frame with a wide secondary frame.
 */
export function CompanyStorySection({ content }: CompanyStorySectionProps) {
  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="default"
      aria-labelledby="company-story-heading"
    >
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Column: Editorial Story + Integrated 03 Highlight Band */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-6">
            <div className="flex flex-col gap-5 lg:gap-6">
              <SectionHeading
                as="h2"
                id="company-story-heading"
                eyebrow={content.eyebrow}
                title={content.heading}
                accent={content.headingAccent}
                layout="left"
                surface="light"
              />

              <FadeIn
                direction="up"
                delay={0.12}
                className="flex flex-col gap-4 border-l-2 border-coral pl-5 lg:pl-6"
              >
                {content.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-body text-pretty text-text-secondary"
                  >
                    {paragraph}
                  </p>
                ))}
              </FadeIn>
            </div>

            {/* Integrated 03 Renewable Energy Business Areas Highlight */}
            <FadeIn
              direction="up"
              distance={MOTION_PRESETS.distance.subtle}
              delay={0.18}
              className="flex flex-col justify-between gap-5 rounded-card border border-dark bg-forest p-6 text-cream sm:flex-row sm:items-center lg:p-7"
            >
              <div className="flex items-center gap-4 sm:gap-5">
                <CountUp
                  value={content.highlight.count}
                  delay={0.18}
                  start="top 92%"
                  className="font-display text-5xl leading-none font-bold text-coral tabular-nums lg:text-6xl"
                />
                <span className="max-w-44 font-display text-base leading-snug font-semibold text-cream lg:text-lg">
                  {content.highlight.label}
                </span>
              </div>

              <ul className="flex flex-col gap-2 border-t border-border-dark pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                {content.highlight.areas.map((area, index) => {
                  const Icon = AREA_ICONS[index] ?? PowerEnergyIcon;
                  return (
                    <li
                      key={area}
                      className="inline-flex items-center gap-2.5 text-supporting font-medium text-text-inverse-muted"
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0 text-coral" />
                      <span>{area}</span>
                    </li>
                  );
                })}
              </ul>
            </FadeIn>
          </div>

          {/* Right Column: Asymmetric Dual Editorial Image Composition */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-stretch lg:col-span-6">
            <RevealImage
              direction="left"
              className="relative aspect-story-tall w-full overflow-hidden rounded-media border border-subtle bg-muted sm:col-span-7 sm:aspect-auto sm:h-full sm:min-h-80"
            >
              <ParallaxHoverImage>
                <Image
                  src={content.primaryImage.src}
                  alt={content.primaryImage.alt}
                  fill
                  quality={85}
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 58vw, 350px"
                  className="object-cover"
                />
              </ParallaxHoverImage>
            </RevealImage>

            <div className="flex flex-col justify-end gap-4 sm:col-span-5">
              <div className="hidden flex-1 flex-col justify-end rounded-card border border-subtle bg-muted p-5 sm:flex">
                <p className="inline-flex items-center gap-2 text-eyebrow text-text-secondary">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 shrink-0 rounded-full bg-coral"
                  />
                  FOCUS
                </p>
                <p className="mt-2 font-display text-lg leading-snug font-semibold text-forest">
                  Clean generation & dependable power delivery.
                </p>
              </div>

              <RevealImage
                direction="right"
                delay={0.1}
                className="relative aspect-story-wide w-full overflow-hidden rounded-media border border-subtle bg-muted"
              >
                <ParallaxHoverImage>
                  <Image
                    src={content.secondaryImage.src}
                    alt={content.secondaryImage.alt}
                    fill
                    quality={85}
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 42vw, 250px"
                    className="object-cover"
                  />
                </ParallaxHoverImage>
              </RevealImage>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
