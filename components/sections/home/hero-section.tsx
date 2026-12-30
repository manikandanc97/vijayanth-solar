import { LayoutGrid } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { ParallaxMedia } from "@/components/animations/parallax-media";
import { RevealText } from "@/components/animations/reveal-text";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { HeroContent } from "@/types/content";

export interface HeroSectionProps {
  content: HeroContent;
}

/**
 * Section 02 — Cinematic full-bleed Hero Banner.
 * Server Component reproducing the approved Google Stitch hero composition
 * (Home — Desktop `node_3455428337903841302`, Home — Mobile `node_11470006088512614007`).
 *
 * Uses default `variant="coral"` (#FF7867 bg / #174D35 text & icon).
 * Known contrast limitation (3.78:1 default, 3.17:1 hover — below 4.5:1 normal text) is documented in docs/DESIGN.md; `coral-accessible` (#B53D2F, 5.20:1) is retained as an optional alternative.
 */
export function HeroSection({ content }: HeroSectionProps) {
  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative flex min-h-hero w-full items-end overflow-hidden rounded-none bg-dark"
    >
      <ParallaxMedia settleOnMount={false} lagRatio={0.45}>
        <Image
          src={content.image.src}
          alt={content.image.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-hero-focal"
        />
      </ParallaxMedia>

      <div className="hero-overlay absolute inset-0" aria-hidden="true" />

      <Container className="relative z-10 flex w-full flex-col gap-5 pt-32 pb-12 sm:pt-36 lg:gap-6 lg:pt-44 lg:pb-20">
        <FadeIn
          immediate
          direction="up"
          distance={MOTION_PRESETS.distance.subtle}
          delay={0}
          duration={MOTION_PRESETS.duration.fade}
          className="inline-flex items-center gap-2 self-start rounded-full border border-cream/30 bg-dark/80 px-3 py-1 lg:px-4 lg:py-1.5"
        >
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
            aria-hidden="true"
          />
          <span className="text-eyebrow text-cream">{content.eyebrow}</span>
        </FadeIn>

        <RevealText variant="hero" immediate delay={0.08}>
          <h1
            id="hero-heading"
            className="max-w-3xl text-hero-h1 text-balance text-cream"
          >
            {content.heading}
          </h1>
        </RevealText>

        <FadeIn
          immediate
          direction="up"
          distance={MOTION_PRESETS.distance.subtle}
          delay={0.22}
          duration={MOTION_PRESETS.duration.fade}
        >
          <p className="max-w-2xl text-body text-pretty text-cream/90 lg:text-lg lg:leading-relaxed">
            {content.description}
          </p>
        </FadeIn>

        <StaggerReveal
          immediate
          stagger={MOTION_PRESETS.stagger.hero}
          delay={0.34}
          duration={MOTION_PRESETS.duration.staggerItem}
          distance={MOTION_PRESETS.distance.subtle}
          className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 lg:pt-2"
        >
          <Button asChild variant="coral" className="group w-full sm:w-auto">
            <Link href={content.primaryCta.href}>
              <span>{content.primaryCta.label}</span>
              <PowerEnergyIcon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110" />
            </Link>
          </Button>

          <Button
            asChild
            variant="outline-light"
            className="group w-full border-cream/50 hover:border-cream sm:w-auto"
          >
            <Link href={content.secondaryCta.href}>
              <span>{content.secondaryCta.label}</span>
              <LayoutGrid
                className="h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                aria-hidden="true"
              />
            </Link>
          </Button>
        </StaggerReveal>
      </Container>
    </section>
  );
}
