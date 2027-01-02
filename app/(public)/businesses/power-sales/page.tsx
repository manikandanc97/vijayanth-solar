import type { Metadata } from "next";
import { ContentUnavailable } from "@/components/layout/content-unavailable";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { BusinessFaqSection } from "@/components/sections/businesses/business-faq-section";
import {
  PowerBenefitsSection,
  PowerEnquiryProcessSection,
  PowerFlowSection,
  PowerOverviewSection,
  PowerWhoWeServeSection,
} from "@/components/sections/businesses/power-sales-sections";
import { getPowerSalesPageContent } from "@/services/content/pages";
import { getPublicPageSeo } from "@/services/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublicPageSeo("power-sales");
  return {
    title: seo?.seoTitle ?? "Power Sales",
    ...(seo?.seoDescription ? { description: seo.seoDescription } : {}),
    alternates: {
      canonical: seo?.canonicalPath ?? "/businesses/power-sales",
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

export default async function PowerSalesPage() {
  const content = await getPowerSalesPageContent();

  if (!content) {
    return <ContentUnavailable title="Power Sales" />;
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={content.hero} id="power-hero" />
      <PowerOverviewSection content={content.overview} />
      {content.energyFlow.nodes.length > 0 ? (
        <PowerFlowSection content={content.energyFlow} />
      ) : null}
      {content.whoWeServe.items.length > 0 ? (
        <PowerWhoWeServeSection content={content.whoWeServe} />
      ) : null}
      {content.benefits.items.length > 0 ? (
        <PowerBenefitsSection content={content.benefits} />
      ) : null}
      {content.enquiryProcess.steps.length > 0 ? (
        <PowerEnquiryProcessSection content={content.enquiryProcess} />
      ) : null}
      {content.faq.items.length > 0 ? (
        <BusinessFaqSection content={content.faq} surface="muted" />
      ) : null}
    </main>
  );
}
