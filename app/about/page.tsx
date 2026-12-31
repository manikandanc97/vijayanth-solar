import type { Metadata } from "next";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { CompanyStorySection } from "@/components/sections/about/company-story-section";
import { CoreValuesSection } from "@/components/sections/about/core-values-section";
import { EnergyPortfolioSection } from "@/components/sections/about/energy-portfolio-section";
import { OurApproachSection } from "@/components/sections/about/our-approach-section";
import { SustainabilitySection } from "@/components/sections/about/sustainability-section";
import { VisionMissionSection } from "@/components/sections/about/vision-mission-section";
import { getAboutPageContent } from "@/services/content.service";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Vidhyan Cosmic Powers, our renewable energy focus across Solar Plant, Wind Mill, and Power Sales, and the principles guiding our approach to clean power.",
  alternates: {
    canonical: "/about",
  },
};

export default async function AboutPage() {
  const content = await getAboutPageContent();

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
