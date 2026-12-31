import type { Metadata } from "next";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { BusinessFaqSection } from "@/components/sections/businesses/business-faq-section";
import {
  PowerBenefitsSection,
  PowerEnquiryProcessSection,
  PowerFlowSection,
  PowerOverviewSection,
  PowerWhoWeServeSection,
} from "@/components/sections/businesses/power-sales-sections";
import { getPowerSalesPageContent } from "@/services/content.service";

export const metadata: Metadata = {
  title: "Power Sales",
  description:
    "Explore renewable power supply opportunities for commercial businesses, industrial enterprises, and institutions with Vidhyan Cosmic Powers.",
  alternates: {
    canonical: "/businesses/power-sales",
  },
};

export default async function PowerSalesPage() {
  const content = await getPowerSalesPageContent();

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={content.hero} id="power-hero" />
      <PowerOverviewSection content={content.overview} />
      <PowerFlowSection content={content.energyFlow} />
      <PowerWhoWeServeSection content={content.whoWeServe} />
      <PowerBenefitsSection content={content.benefits} />
      <PowerEnquiryProcessSection content={content.enquiryProcess} />
      <BusinessFaqSection content={content.faq} surface="muted" />
    </main>
  );
}
