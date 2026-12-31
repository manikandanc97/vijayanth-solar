import type { Metadata } from "next";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { BusinessFaqSection } from "@/components/sections/businesses/business-faq-section";
import { RelatedProjectsGrid } from "@/components/sections/businesses/related-projects-grid";
import {
  WindAdvantagesSection,
  WindHowItWorksSection,
  WindInfrastructureSection,
  WindOverviewSection,
} from "@/components/sections/businesses/wind-mill-sections";
import {
  getProjectsByCategory,
  getWindMillPageContent,
} from "@/services/content.service";

export const metadata: Metadata = {
  title: "Wind Mill",
  description:
    "Discover how wind energy infrastructure complements solar generation through responsible planning and grid connectivity at Vidhyan Cosmic Powers.",
  alternates: {
    canonical: "/businesses/wind-mill",
  },
};

export default async function WindMillPage() {
  const [content, windProjects] = await Promise.all([
    getWindMillPageContent(),
    getProjectsByCategory("wind-energy"),
  ]);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={content.hero} id="wind-hero" />
      <WindOverviewSection content={content.overview} />
      <WindHowItWorksSection content={content.howItWorks} />
      <WindInfrastructureSection content={content.infrastructure} />
      <WindAdvantagesSection content={content.advantages} />
      <RelatedProjectsGrid
        id={content.projects.id}
        eyebrow={content.projects.eyebrow}
        heading={content.projects.heading}
        headingAccent={content.projects.headingAccent}
        description={content.projects.description}
        projects={windProjects}
        surface="cream"
      />
      <BusinessFaqSection
        content={content.faq}
        surface={windProjects.length > 0 ? "muted" : "cream"}
      />
    </main>
  );
}
