import { Newspaper } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/animations/fade-in";
import { RevealImage } from "@/components/animations/reveal-image";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import type { BlogsInsightsContent } from "@/types/content";

export interface BlogsInsightsSectionProps {
  content: BlogsInsightsContent;
}

/**
 * Section 08 — Blogs & Insights (55:45 asymmetric editorial layout).
 * Mirrors the approved Google Stitch layout on Cream surface with
 * opposing curtain image reveals and staggered entrance motion.
 */
export function BlogsInsightsSection({ content }: BlogsInsightsSectionProps) {
  const featuredArticle =
    content.articles.find((article) => article.featured) ?? content.articles[0];
  const secondaryArticles = content.articles.filter(
    (article) => article.id !== featuredArticle?.id,
  );

  return (
    <Section
      id={content.id}
      surface="cream"
      spacing="compact"
      aria-labelledby="blogs-insights-heading"
      className="rounded-none"
    >
      <Container>
        <div className="flex flex-col gap-6 lg:gap-8">
          {/* Split Editorial Header */}
          <SectionHeading
            as="h2"
            id="blogs-insights-heading"
            eyebrow={content.eyebrow}
            title={content.heading}
            accent={content.headingAccent}
            description={content.description}
            layout="split"
            surface="light"
          />

          {/* 55:45 Asymmetric Editorial Grid */}
          <div className="grid grid-cols-insights-split items-stretch gap-6 lg:gap-8">
            {/* Featured Article */}
            {featuredArticle ? (
              <FadeIn
                direction="up"
                distance={MOTION_PRESETS.distance.large}
                className="h-full"
              >
                <article className="group relative flex h-full flex-col overflow-hidden rounded-card bg-forest text-cream">
                  <div className="image-anime relative min-h-insight-featured flex-1 overflow-hidden bg-dark">
                    <RevealImage direction="left" className="h-full w-full">
                      <ResponsiveImage
                        src={featuredArticle.image.src}
                        alt={featuredArticle.image.alt}
                        fill
                        sizes="(max-width: 1023px) 100vw, 55vw"
                        frameClassName="h-full w-full rounded-none bg-dark"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
                      />
                    </RevealImage>
                    <span className="absolute top-3 left-3 z-20 inline-flex items-center gap-2 rounded-full bg-forest px-3 py-1 text-eyebrow font-sans text-cream lg:top-4 lg:left-4">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                      />
                      {content.featuredBadgeLabel}
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-4 bg-forest p-5 lg:p-6">
                    <div className="flex flex-col gap-1.5 lg:gap-2">
                      <span className="text-eyebrow font-sans font-semibold text-coral">
                        {featuredArticle.category}
                      </span>
                      <h3 className="text-feature-title font-display font-semibold text-balance text-cream lg:text-card-title">
                        {featuredArticle.title}
                      </h3>
                    </div>

                    <Link
                      href={featuredArticle.href}
                      aria-label={`Read ${featuredArticle.title}`}
                      className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-full bg-coral text-coral-foreground transition-colors duration-200 group-hover:bg-coral-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream motion-reduce:transition-none"
                    >
                      <SignatureArrowIcon className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                    </Link>
                  </div>
                </article>
              </FadeIn>
            ) : null}

            {/* Right Column: Secondary Article Rows + Integrated CTA */}
            <div className="flex h-full flex-col justify-between">
              <StaggerReveal
                selector="article"
                stagger={MOTION_PRESETS.stagger.card}
                className="grid flex-1 grid-cols-1 lg:grid-rows-2"
              >
                {secondaryArticles.map((article, index) => (
                  <article
                    key={article.id}
                    className={
                      index === 0
                        ? "group grid grid-cols-insight-row items-center gap-4 border-b border-subtle pb-4 sm:gap-6 lg:pb-6"
                        : "group grid grid-cols-insight-row items-center gap-4 border-b border-subtle py-4 sm:gap-6 lg:py-6"
                    }
                  >
                    <RevealImage
                      direction="left"
                      delay={index * 0.08}
                      className="image-anime h-full min-h-insight-thumb rounded-button bg-muted"
                    >
                      <ResponsiveImage
                        src={article.image.src}
                        alt={article.image.alt}
                        fill
                        sizes="(max-width: 639px) 104px, 192px"
                        frameClassName="min-h-insight-thumb h-full w-full rounded-none bg-muted"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
                      />
                    </RevealImage>

                    <div className="flex flex-col gap-1.5 sm:gap-2">
                      <span className="text-eyebrow font-sans font-semibold text-heading-accent">
                        {article.category}
                      </span>
                      <h3 className="text-feature-title font-display font-semibold text-balance text-forest">
                        {article.title}
                      </h3>
                      <p className="hidden text-supporting text-pretty text-text-secondary sm:line-clamp-2">
                        {article.excerpt}
                      </p>
                      <Link
                        href={article.href}
                        className="inline-flex w-fit items-center gap-2 pt-1 text-supporting font-sans font-semibold text-forest transition-colors duration-200 hover:text-heading-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                      >
                        <span>{content.readMoreLabel}</span>
                        <SignatureArrowIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                      </Link>
                    </div>
                  </article>
                ))}
              </StaggerReveal>

              {/* Integrated Right-Column View All Insights CTA */}
              <FadeIn
                direction="up"
                delay={0.12}
                className="flex justify-end pt-4 lg:pt-6"
              >
                <Button
                  asChild
                  variant="coral"
                  size="default"
                  className="group"
                >
                  <Link href={content.cta.href}>
                    <Newspaper
                      className="h-4.5 w-4.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{content.cta.label}</span>
                    <SignatureArrowIcon className="h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                  </Link>
                </Button>
              </FadeIn>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
