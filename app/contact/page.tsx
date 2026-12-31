import type { Metadata } from "next";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { ContactFaqSection } from "@/components/sections/contact/contact-faq-section";
import { ContactOverviewSection } from "@/components/sections/contact/contact-overview-section";
import { EnquiryFocusSection } from "@/components/sections/contact/enquiry-focus-section";
import { LocationMapSection } from "@/components/sections/contact/location-map-section";
import { getContactPageContent } from "@/services/content.service";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with Vidhyan Cosmic Powers for Solar Plant, Wind Mill, and Power Sales enquiries. View contact details, submit an enquiry, and explore office location details.",
  alternates: {
    canonical: "/contact",
  },
};

export default async function ContactPage() {
  const content = await getContactPageContent();

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={content.hero} id="contact-hero" />
      <ContactOverviewSection content={content.overview} />
      <EnquiryFocusSection content={content.enquiryFocus} />
      <LocationMapSection
        content={content.location}
        address={content.overview.contact.address}
      />
      <ContactFaqSection content={content.faq} />
    </main>
  );
}
