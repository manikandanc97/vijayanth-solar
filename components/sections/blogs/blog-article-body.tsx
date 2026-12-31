import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { RevealImage } from "@/components/animations/reveal-image";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { TransmissionTowerIcon } from "@/components/icons/transmission-tower-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { BlogReadingProgress } from "@/components/sections/blogs/blog-reading-progress";
import { BlogShareActions } from "@/components/sections/blogs/blog-share-actions";
import { BlogToc } from "@/components/sections/blogs/blog-toc";
import { Button } from "@/components/ui/button";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import {
  extractArticleHeadings,
  getArticleKeyInsight,
  getBusinessExplorationForCategory,
  type KeyInsightCallout,
} from "@/lib/utils/blog-editorial";
import type { BlogArticle } from "@/types/content";

export interface BlogArticleBodyProps {
  article: BlogArticle;
  relatedArticles: BlogArticle[];
}

function EnergyIcon({
  icon,
  className,
}: {
  icon: KeyInsightCallout["icon"];
  className?: string;
}) {
  if (icon === "solar") return <SolarPanelIcon className={className} />;
  if (icon === "wind") return <WindTurbineIcon className={className} />;
  if (icon === "transmission") {
    return <TransmissionTowerIcon className={className} />;
  }
  return <PowerEnergyIcon className={className} />;
}

/**
 * Editorial article template for /blogs/[slug].
 * Balanced 70:30 desktop layout with a comfortable reading measure (~780px),
 * sticky table of contents + contextual business exploration card,
 * selective Key Insight callouts, share/copy actions, and reading progress bar.
 */
export function BlogArticleBody({
  article,
  relatedArticles,
}: BlogArticleBodyProps) {
  const headings = extractArticleHeadings(article.content);
  const keyInsight = getArticleKeyInsight(article.slug);
  const businessCard = getBusinessExplorationForCategory(article.category);

  const headingOrderByBlockIndex = new Map<number, number>();
  let headingCount = 0;
  for (let i = 0; i < article.content.length; i += 1) {
    if (article.content[i]?.type === "heading") {
      headingOrderByBlockIndex.set(i, headingCount);
      headingCount += 1;
    }
  }
  const introBlockIndex = article.content.findIndex(
    (block) => block.type === "paragraph",
  );

  return (
    <>
      <BlogReadingProgress targetId="article-content-column" />

      <Section
        surface="cream"
        spacing="default"
        aria-label="Article content"
        className="rounded-none"
      >
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-blog-detail lg:items-start lg:gap-12">
            <article
              id="article-content-column"
              className="flex w-full max-w-article flex-col gap-8"
            >
              <div className="overflow-hidden rounded-card border border-subtle bg-muted">
                <RevealImage direction="up" className="w-full">
                  <ParallaxHoverImage>
                    <ResponsiveImage
                      src={article.image.src}
                      alt={article.image.alt}
                      fill
                      loading="eager"
                      sizes="(max-width: 1023px) 100vw, 780px"
                      frameClassName="aspect-story-wide w-full rounded-none bg-muted"
                      className="object-cover"
                    />
                  </ParallaxHoverImage>
                </RevealImage>
              </div>

              <BlogToc items={headings} variant="mobile" />

              <div className="flex flex-col gap-6">
                {article.content.map((block, index) => {
                  if (block.type === "heading") {
                    const order = headingOrderByBlockIndex.get(index) ?? 0;
                    const currentHeading = headings[order];
                    const showCalloutBeforeNext =
                      keyInsight &&
                      order === keyInsight.insertAfterHeadingIndex;

                    return (
                      <div key={`${article.id}-h-wrap-${index}`}>
                        {showCalloutBeforeNext ? (
                          <aside
                            aria-label={keyInsight.label}
                            className="my-4 rounded-card border border-l-4 border-subtle border-l-heading-accent bg-muted p-6 sm:p-7"
                          >
                            <div className="flex items-start gap-4">
                              <span
                                aria-hidden="true"
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-button bg-cream text-heading-accent"
                              >
                                <EnergyIcon
                                  icon={keyInsight.icon}
                                  className="h-5 w-5"
                                />
                              </span>
                              <div className="flex flex-col gap-1.5">
                                <p className="text-eyebrow font-semibold text-coral-accessible">
                                  {keyInsight.label}
                                </p>
                                <p className="text-body leading-relaxed text-pretty text-forest">
                                  {keyInsight.text}
                                </p>
                              </div>
                            </div>
                          </aside>
                        ) : null}

                        <h2
                          id={currentHeading?.id}
                          className="scroll-mt-28 border-t border-subtle pt-8 text-heading-3 font-display font-semibold text-balance text-forest first:border-t-0 first:pt-2"
                        >
                          {block.text}
                        </h2>
                      </div>
                    );
                  }

                  if (block.type === "list") {
                    return (
                      <ul
                        key={`${article.id}-ul-${index}`}
                        className="flex list-disc flex-col gap-3.5 pl-6 text-body leading-relaxed text-pretty text-text-secondary marker:text-heading-accent"
                      >
                        {block.items.map((item) => (
                          <li key={item} className="pl-1">
                            {item}
                          </li>
                        ))}
                      </ul>
                    );
                  }

                  const isIntro = index === introBlockIndex;

                  return (
                    <p
                      key={`${article.id}-p-${index}`}
                      className={
                        isIntro
                          ? "text-lg leading-relaxed font-normal text-pretty text-forest"
                          : "text-body leading-relaxed text-pretty text-text-secondary"
                      }
                    >
                      {block.text}
                    </p>
                  );
                })}
              </div>

              <div className="flex flex-col gap-6 border-t border-subtle pt-8">
                <BlogShareActions title={article.title} />

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-subtle pt-6">
                  <Button asChild variant="outline" size="default">
                    <Link href="/blogs">
                      <ArrowLeft
                        className="h-4.5 w-4.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Back to All Insights</span>
                    </Link>
                  </Button>
                </div>
              </div>
            </article>

            <aside
              aria-label="Article navigation and related business"
              className="hidden lg:sticky lg:top-28 lg:flex lg:flex-col lg:gap-6 lg:self-start"
            >
              <BlogToc items={headings} variant="desktop" />

              <div className="flex flex-col gap-4 rounded-card bg-forest p-6 text-cream">
                <p className="inline-flex items-center gap-2 text-eyebrow text-cream/85">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 shrink-0 rounded-full bg-coral"
                  />
                  <span>{businessCard.eyebrow}</span>
                </p>

                <div className="flex flex-col gap-2">
                  <h3 className="text-feature-title font-display font-semibold text-balance text-cream">
                    {businessCard.title}
                  </h3>
                  <p className="text-supporting leading-relaxed text-pretty text-text-inverse-muted">
                    {businessCard.description}
                  </p>
                </div>

                <div className="pt-1">
                  <Button
                    asChild
                    variant="coral"
                    size="default"
                    className="w-full"
                  >
                    <Link href={businessCard.href}>
                      {businessCard.icon === "solar" ? (
                        <SolarPanelIcon className="h-4.5 w-4.5 shrink-0" />
                      ) : businessCard.icon === "wind" ? (
                        <WindTurbineIcon className="h-4.5 w-4.5 shrink-0" />
                      ) : (
                        <PowerEnergyIcon className="h-4.5 w-4.5 shrink-0" />
                      )}
                      <span>{businessCard.ctaLabel}</span>
                    </Link>
                  </Button>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </Section>

      {relatedArticles.length > 0 ? (
        <Section
          surface="muted"
          spacing="default"
          aria-labelledby="related-articles-heading"
          className="rounded-none border-t border-subtle"
        >
          <Container className="flex flex-col gap-8 lg:gap-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              <SectionHeading
                as="h2"
                id="related-articles-heading"
                eyebrow="KEEP READING"
                title="Related"
                accent="Insights."
                description="Continue exploring perspectives on renewable energy infrastructure and clean power supply."
                layout="left"
                surface="light"
                className="max-w-2xl"
              />

              <div className="shrink-0">
                <Button asChild variant="outline" size="default">
                  <Link href="/blogs">
                    <span>View All Insights</span>
                    <SignatureArrowIcon className="h-4.5 w-4.5 shrink-0" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {relatedArticles.map((related) => (
                <article
                  key={related.id}
                  className="group flex h-full flex-col overflow-hidden rounded-card border border-subtle bg-surface-white transition-colors duration-200 hover:border-forest/35"
                >
                  <Link
                    href={related.href}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block overflow-hidden bg-muted"
                  >
                    <ParallaxHoverImage>
                      <ResponsiveImage
                        src={related.image.src}
                        alt={related.image.alt}
                        fill
                        sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 380px"
                        frameClassName="aspect-video w-full rounded-none bg-muted"
                        className="object-cover"
                      />
                    </ParallaxHoverImage>
                  </Link>

                  <div className="flex flex-1 flex-col gap-2.5 p-4">
                    <div className="flex items-center gap-2 text-supporting text-text-secondary">
                      <span className="text-eyebrow font-sans font-semibold text-coral-accessible">
                        {related.category}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 shrink-0 rounded-full bg-subtle"
                      />
                      <time dateTime={related.publishedAt}>
                        {related.dateLabel}
                      </time>
                    </div>

                    <h3 className="line-clamp-2 font-display text-base leading-snug font-semibold text-balance text-forest lg:text-lg">
                      <Link
                        href={related.href}
                        className="rounded-sm transition-colors duration-200 hover:text-coral-accessible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                      >
                        {related.title}
                      </Link>
                    </h3>

                    <div className="mt-auto pt-2">
                      <Link
                        href={related.href}
                        className="inline-flex min-h-touch items-center gap-1.5 rounded-sm text-supporting font-sans font-semibold text-forest transition-colors duration-200 hover:text-coral-accessible focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:min-h-0"
                      >
                        <span>Read Article</span>
                        <SignatureArrowIcon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}
    </>
  );
}
