import type { Metadata } from "next";
import { ContentUnavailable } from "@/components/layout/content-unavailable";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { ContactFaqSection } from "@/components/sections/contact/contact-faq-section";
import { ContactOverviewSection } from "@/components/sections/contact/contact-overview-section";
import { EnquiryFocusSection } from "@/components/sections/contact/enquiry-focus-section";
import { LocationMapSection } from "@/components/sections/contact/location-map-section";
import { getContactPageContent } from "@/services/content/pages";
import { getPublicPageSeo } from "@/services/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublicPageSeo("contact");
  return {
    title: seo?.seoTitle ?? "Contact Us",
    ...(seo?.seoDescription ? { description: seo.seoDescription } : {}),
    alternates: {
      canonical: seo?.canonicalPath ?? "/contact",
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

export default async function ContactPage() {
  const content = await getContactPageContent();

  if (!content) {
    return <ContentUnavailable title="Contact Us" />;
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={content.hero} id="contact-hero" />
      <ContactOverviewSection content={content.overview} />
      {content.enquiryFocus.items.length > 0 ? (
        <EnquiryFocusSection content={content.enquiryFocus} />
      ) : null}
      <LocationMapSection
        content={content.location}
        address={content.overview.contact.address}
      />
      {content.faq.items.length > 0 ? (
        <ContactFaqSection content={content.faq} />
      ) : null}
    </main>
  );
}
