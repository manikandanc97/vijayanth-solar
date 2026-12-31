import type { Metadata } from "next";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { BusinessFaqSection } from "@/components/sections/businesses/business-faq-section";
import { RelatedProjectsGrid } from "@/components/sections/businesses/related-projects-grid";
import {
  SolarBenefitsSection,
  SolarOverviewSection,
  SolarProcessSection,
  SolarSolutionsSection,
} from "@/components/sections/businesses/solar-plant-sections";
import {
  getProjectsByCategory,
  getSolarPlantPageContent,
} from "@/services/content.service";

export const metadata: Metadata = {
  title: "Solar Plant",
  description:
    "Explore utility-scale, commercial, and industrial solar plant infrastructure and development processes at Vidhyan Cosmic Powers.",
  alternates: {
    canonical: "/businesses/solar-plant",
  },
};

export default async function SolarPlantPage() {
  const [content, solarProjects] = await Promise.all([
    getSolarPlantPageContent(),
    getProjectsByCategory("solar-energy"),
  ]);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={content.hero} id="solar-hero" />
      <SolarOverviewSection content={content.overview} />
      <SolarSolutionsSection content={content.solutions} />
      <SolarProcessSection content={content.process} />
      <SolarBenefitsSection content={content.benefits} />
      <RelatedProjectsGrid
        id={content.projects.id}
        eyebrow={content.projects.eyebrow}
        heading={content.projects.heading}
        headingAccent={content.projects.headingAccent}
        description={content.projects.description}
        projects={solarProjects}
        surface="cream"
      />
      <BusinessFaqSection
        content={content.faq}
        surface={solarProjects.length > 0 ? "muted" : "cream"}
      />
    </main>
  );
}
