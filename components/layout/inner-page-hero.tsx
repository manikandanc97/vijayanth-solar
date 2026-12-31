import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { FadeIn } from "@/components/animations/fade-in";
import { ParallaxMedia } from "@/components/animations/parallax-media";
import { RevealText } from "@/components/animations/reveal-text";
import { Container } from "@/components/layout/container";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { InnerPageHeroContent } from "@/types/content";

export interface InnerPageHeroProps {
  content: InnerPageHeroContent;
  id?: string;
  metaSlot?: ReactNode;
}

/**
 * Reusable Inner Page Hero for all secondary corporate routes (/about, /businesses, /projects, /contact, etc.).
 * Reuses the global Header and HeaderTopBar above, providing consistent compact height,
 * cinematic dark-green overlay, accessible breadcrumb navigation, and editorial H1 reveal.
 */
export function InnerPageHero({
  content,
  id = "inner-hero",
  metaSlot,
}: InnerPageHeroProps) {
  return (
    <section
      id={id}
      data-top-surface="dark"
      aria-labelledby={`${id}-heading`}
      className="relative flex min-h-inner-hero w-full items-end overflow-hidden rounded-none bg-dark"
    >
      <ParallaxMedia>
        <Image
          src={content.image.src}
          alt={content.image.alt}
          fill
          preload
          fetchPriority="high"
          quality={85}
          sizes="100vw"
          className="object-cover object-center"
        />
      </ParallaxMedia>

      <div className="inner-hero-overlay absolute inset-0" aria-hidden="true" />

      <Container className="relative z-10 flex w-full flex-col gap-4 pt-32 pb-10 sm:pt-36 md:pt-40 md:pb-12 lg:gap-5 lg:pt-44 lg:pb-14">
        <FadeIn
          immediate
          direction="up"
          distance={MOTION_PRESETS.distance.subtle}
        >
          <nav aria-label="Breadcrumb" className="flex items-center">
            <ol className="inline-flex flex-wrap items-center gap-1.5 text-supporting text-cream/85">
              {content.breadcrumbs.map((crumb, index) => {
                const isLast = index === content.breadcrumbs.length - 1;
                return (
                  <li
                    key={crumb.label}
                    className="inline-flex items-center gap-1.5"
                  >
                    {index > 0 ? (
                      <ChevronRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-coral"
                      />
                    ) : null}
                    {crumb.href && !isLast ? (
                      <Link
                        href={crumb.href}
                        className="inline-flex min-h-touch items-center rounded-sm transition-colors duration-200 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        aria-current={isLast ? "page" : undefined}
                        className="font-medium text-cream"
                      >
                        {crumb.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </FadeIn>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="flex max-w-3xl flex-col gap-3">
            {content.eyebrow ? (
              <FadeIn
                immediate
                direction="up"
                distance={MOTION_PRESETS.distance.subtle}
              >
                <p className="inline-flex items-center gap-2 text-eyebrow text-cream">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 shrink-0 rounded-full bg-coral"
                  />
                  {content.eyebrow}
                </p>
              </FadeIn>
            ) : null}

            <RevealText variant="hero" immediate>
              <h1
                id={`${id}-heading`}
                className="text-heading-1 font-display text-balance text-cream lg:text-hero-h1"
              >
                {content.heading}
                {content.headingAccent ? (
                  <>
                    {" "}
                    <span className="text-coral">{content.headingAccent}</span>
                  </>
                ) : null}
              </h1>
            </RevealText>

            {metaSlot ? (
              <FadeIn
                immediate
                direction="up"
                distance={MOTION_PRESETS.distance.subtle}
                delay={MOTION_PRESETS.heroDelay.description}
              >
                {metaSlot}
              </FadeIn>
            ) : null}
          </div>

          <FadeIn
            immediate
            direction="up"
            distance={MOTION_PRESETS.distance.subtle}
            delay={MOTION_PRESETS.heroDelay.description}
            className="max-w-md lg:pb-1"
          >
            <p className="text-body text-pretty text-text-inverse-muted">
              {content.description}
            </p>
          </FadeIn>
        </div>
      </Container>
    </section>
  );
}
