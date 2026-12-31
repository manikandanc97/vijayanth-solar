import { CheckCircle2, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { SolarGridPattern } from "@/components/patterns/solar-grid-pattern";
import { Button } from "@/components/ui/button";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { AboutSustainabilityContent } from "@/types/content";

export interface SustainabilitySectionProps {
  content: AboutSustainabilityContent;
}

/**
 * Section 07 — Commitment to Sustainability ("Committed to a Cleaner Tomorrow.").
 * Cinematic renewable energy photograph paired with an integrated Forest Green content panel
 * and a compact Contact Our Team action inside the section—no standalone CTA banner.
 */
export function SustainabilitySection({ content }: SustainabilitySectionProps) {
  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="compact"
      aria-labelledby="sustainability-heading"
      className="pb-16 md:pb-20 lg:pb-24"
    >
      <Container>
        <div className="grid grid-cols-1 overflow-hidden rounded-media border border-subtle bg-dark shadow-floating lg:grid-cols-12 lg:items-stretch">
          {/* Left Cinematic Renewable Energy Photograph */}
          <div className="relative min-h-sustainability-media lg:col-span-6">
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
                  sizes="(max-width: 1023px) 100vw, 640px"
                  className="object-cover"
                />
              </ParallaxHoverImage>
            </RevealImage>
            <div
              aria-hidden="true"
              className="sustainability-media-overlay pointer-events-none absolute inset-0"
            />
          </div>

          {/* Right Integrated Forest Green Content Panel */}
          <div className="relative flex flex-col justify-between gap-7 overflow-hidden bg-forest p-7 text-cream md:p-9 lg:col-span-6 lg:p-11">
            <SolarGridPattern variant="dark" className="opacity-45" />

            <div className="relative z-10 flex flex-col gap-5">
              <SectionHeading
                as="h2"
                id="sustainability-heading"
                eyebrow={content.eyebrow}
                title={content.heading}
                accent={content.headingAccent}
                description={content.description}
                layout="left"
                surface="dark"
              />

              <FadeIn
                direction="up"
                distance={MOTION_PRESETS.distance.subtle}
                delay={0.14}
              >
                <ul className="flex flex-col gap-3 border-t border-border-dark pt-5">
                  {content.commitments.map((commitment) => (
                    <li
                      key={commitment}
                      className="flex items-start gap-3 text-supporting text-cream/90"
                    >
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 h-4.5 w-4.5 shrink-0 text-coral"
                      />
                      <span>{commitment}</span>
                    </li>
                  ))}
                </ul>
              </FadeIn>
            </div>

            <FadeIn
              direction="up"
              distance={MOTION_PRESETS.distance.subtle}
              delay={0.2}
              className="relative z-10 pt-1"
            >
              <Button asChild variant="coral" className="w-full sm:w-auto">
                <Link href={content.cta.href}>
                  <Mail className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span>{content.cta.label}</span>
                </Link>
              </Button>
            </FadeIn>
          </div>
        </div>
      </Container>
    </Section>
  );
}
