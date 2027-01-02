import type { Metadata } from "next";
import { ContentUnavailable } from "@/components/layout/content-unavailable";
import { AboutSection } from "@/components/sections/home/about-section";
import { BlogsInsightsSection } from "@/components/sections/home/blogs-insights-section";
import { BusinessesSection } from "@/components/sections/home/businesses-section";
import { EnergyCapacitySection } from "@/components/sections/home/energy-capacity-section";
import { FaqSection } from "@/components/sections/home/faq-section";
import { FeaturedProjectsSection } from "@/components/sections/home/featured-projects-section";
import { GoogleReviewsSection } from "@/components/sections/home/google-reviews-section";
import { HeroSection } from "@/components/sections/home/hero-section";
import { WhyChooseUsSection } from "@/components/sections/home/why-choose-us-section";
import {
  getAboutContent,
  getBusinessesContent,
  getEnergyCapacityContent,
  getFaqSectionContent,
  getFeaturedProjectsContent,
  getGoogleReviewsContent,
  getHeroContent,
  getWhyChooseUsContent,
} from "@/services/content/home-sections";
import { getBlogsInsightsContent } from "@/services/content/blogs";
import { getPublicPageSeo } from "@/services/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublicPageSeo("home");
  if (!seo) {
    return {};
  }

  return {
    ...(seo.seoTitle ? { title: { absolute: seo.seoTitle } } : {}),
    ...(seo.seoDescription ? { description: seo.seoDescription } : {}),
    alternates: {
      canonical: seo.canonicalPath ?? "/",
    },
    ...(seo.noIndex ? { robots: { index: false, follow: false } } : {}),
    ...(seo.ogImage
      ? {
          openGraph: {
            images: [{ url: seo.ogImage.url, alt: seo.ogImage.alt }],
          },
        }
      : {}),
  };
}

export default async function HomePage() {
  const [
    hero,
    about,
    businesses,
    featuredProjects,
    energyCapacity,
    whyChooseUs,
    googleReviews,
    blogsInsights,
    faqSection,
  ] = await Promise.all([
    getHeroContent(),
    getAboutContent(),
    getBusinessesContent(),
    getFeaturedProjectsContent(),
    getEnergyCapacityContent(),
    getWhyChooseUsContent(),
    getGoogleReviewsContent(),
    getBlogsInsightsContent(),
    getFaqSectionContent(),
  ]);

  const hasAnySection = Boolean(
    hero ||
    about ||
    businesses ||
    featuredProjects ||
    energyCapacity ||
    whyChooseUs ||
    googleReviews ||
    blogsInsights ||
    faqSection,
  );

  if (!hasAnySection) {
    return (
      <ContentUnavailable
        title="Welcome to Vidhyan Cosmic Powers"
        description="Published homepage content is being prepared. Please check back shortly or get in touch with our team."
      />
    );
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      {hero ? <HeroSection content={hero} /> : null}
      {about ? <AboutSection content={about} /> : null}
      {businesses ? <BusinessesSection content={businesses} /> : null}
      {featuredProjects && featuredProjects.projects.length > 0 ? (
        <FeaturedProjectsSection content={featuredProjects} />
      ) : null}
      {energyCapacity ? (
        <EnergyCapacitySection content={energyCapacity} />
      ) : null}
      {whyChooseUs ? <WhyChooseUsSection content={whyChooseUs} /> : null}
      {googleReviews ? <GoogleReviewsSection content={googleReviews} /> : null}
      {blogsInsights ? <BlogsInsightsSection content={blogsInsights} /> : null}
      {faqSection ? <FaqSection content={faqSection} /> : null}
    </main>
  );
}
