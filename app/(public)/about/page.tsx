import type { Metadata } from "next";
import { ContentUnavailable } from "@/components/layout/content-unavailable";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { CompanyStorySection } from "@/components/sections/about/company-story-section";
import { CoreValuesSection } from "@/components/sections/about/core-values-section";
import { EnergyPortfolioSection } from "@/components/sections/about/energy-portfolio-section";
import { OurApproachSection } from "@/components/sections/about/our-approach-section";
import { SustainabilitySection } from "@/components/sections/about/sustainability-section";
import { VisionMissionSection } from "@/components/sections/about/vision-mission-section";
import { getAboutPageContent } from "@/services/content/pages";
import { getPublicPageSeo } from "@/services/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublicPageSeo("about");
  return {
    title: seo?.seoTitle ?? "About Us",
    ...(seo?.seoDescription ? { description: seo.seoDescription } : {}),
    alternates: {
      canonical: seo?.canonicalPath ?? "/about",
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

export default async function AboutPage() {
  const content = await getAboutPageContent();

  if (!content) {
    return <ContentUnavailable title="About Us" />;
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={content.hero} id="about-hero" />
      <CompanyStorySection content={content.story} />
      <VisionMissionSection content={content.visionMission} />
      <EnergyPortfolioSection content={content.portfolio} />
      <CoreValuesSection content={content.coreValues} />
      <OurApproachSection content={content.approach} />
      <SustainabilitySection content={content.sustainability} />
    </main>
  );
}
