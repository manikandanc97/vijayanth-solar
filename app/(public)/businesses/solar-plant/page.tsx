import type { Metadata } from "next";
import { ContentUnavailable } from "@/components/layout/content-unavailable";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { BusinessFaqSection } from "@/components/sections/businesses/business-faq-section";
import { RelatedProjectsGrid } from "@/components/sections/businesses/related-projects-grid";
import {
  SolarBenefitsSection,
  SolarOverviewSection,
  SolarProcessSection,
  SolarSolutionsSection,
} from "@/components/sections/businesses/solar-plant-sections";
import { getProjectsByCategory } from "@/services/content/businesses-projects";
import { getPublicPageSeo } from "@/services/content/site";
import { getSolarPlantPageContent } from "@/services/content/pages";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublicPageSeo("solar-plant");
  return {
    title: seo?.seoTitle ?? "Solar Plant",
    ...(seo?.seoDescription ? { description: seo.seoDescription } : {}),
    alternates: {
      canonical: seo?.canonicalPath ?? "/businesses/solar-plant",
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

export default async function SolarPlantPage() {
  const [content, solarProjects] = await Promise.all([
    getSolarPlantPageContent(),
    getProjectsByCategory("solar-energy"),
  ]);

  if (!content) {
    return <ContentUnavailable title="Solar Plant" />;
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={content.hero} id="solar-hero" />
      <SolarOverviewSection content={content.overview} />
      {content.solutions.items.length > 0 ? (
        <SolarSolutionsSection content={content.solutions} />
      ) : null}
      {content.process.steps.length > 0 ? (
        <SolarProcessSection content={content.process} />
      ) : null}
      {content.benefits.items.length > 0 ? (
        <SolarBenefitsSection content={content.benefits} />
      ) : null}
      <RelatedProjectsGrid
        id={content.projects.id}
        eyebrow={content.projects.eyebrow}
        heading={content.projects.heading}
        headingAccent={content.projects.headingAccent}
        description={content.projects.description}
        projects={solarProjects}
        surface="cream"
      />
      {content.faq.items.length > 0 ? (
        <BusinessFaqSection
          content={content.faq}
          surface={solarProjects.length > 0 ? "muted" : "cream"}
        />
      ) : null}
    </main>
  );
}
