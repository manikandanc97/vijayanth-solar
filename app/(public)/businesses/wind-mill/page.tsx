import type { Metadata } from "next";
import { ContentUnavailable } from "@/components/layout/content-unavailable";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { BusinessFaqSection } from "@/components/sections/businesses/business-faq-section";
import { RelatedProjectsGrid } from "@/components/sections/businesses/related-projects-grid";
import {
  WindAdvantagesSection,
  WindHowItWorksSection,
  WindInfrastructureSection,
  WindOverviewSection,
} from "@/components/sections/businesses/wind-mill-sections";
import { getProjectsByCategory } from "@/services/content/businesses-projects";
import { getPublicPageSeo } from "@/services/content/site";
import { getWindMillPageContent } from "@/services/content/pages";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublicPageSeo("wind-mill");
  return {
    title: seo?.seoTitle ?? "Wind Mill",
    ...(seo?.seoDescription ? { description: seo.seoDescription } : {}),
    alternates: {
      canonical: seo?.canonicalPath ?? "/businesses/wind-mill",
    },
    ...(seo?.noIndex ? { robots: { index: false, follow: false } } : {}),
    ...(seo?.ogImage
      ? {
          openGraph: {
            images: [{ url: seo.ogImage.url, alt: seo.ogImage.alt }],
          },
        }
      : {}),
  };
}

export default async function WindMillPage() {
  const [content, windProjects] = await Promise.all([
    getWindMillPageContent(),
    getProjectsByCategory("wind-energy"),
  ]);

  if (!content) {
    return <ContentUnavailable title="Wind Mill" />;
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={content.hero} id="wind-hero" />
      <WindOverviewSection content={content.overview} />
      {content.howItWorks.stages.length > 0 ? (
        <WindHowItWorksSection content={content.howItWorks} />
      ) : null}
      {content.infrastructure.items.length > 0 ? (
        <WindInfrastructureSection content={content.infrastructure} />
      ) : null}
      {content.advantages.items.length > 0 ? (
        <WindAdvantagesSection content={content.advantages} />
      ) : null}
      <RelatedProjectsGrid
        id={content.projects.id}
        eyebrow={content.projects.eyebrow}
        heading={content.projects.heading}
        headingAccent={content.projects.headingAccent}
        description={content.projects.description}
        projects={windProjects}
        surface="cream"
      />
      {content.faq.items.length > 0 ? (
        <BusinessFaqSection
          content={content.faq}
          surface={windProjects.length > 0 ? "muted" : "cream"}
        />
      ) : null}
    </main>
  );
}
