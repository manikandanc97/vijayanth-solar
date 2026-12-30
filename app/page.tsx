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
  getBlogsInsightsContent,
  getBusinessesContent,
  getEnergyCapacityContent,
  getFaqSectionContent,
  getFeaturedProjectsContent,
  getGoogleReviewsContent,
  getHeroContent,
  getWhyChooseUsContent,
} from "@/services/content.service";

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

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <HeroSection content={hero} />
      <AboutSection content={about} />
      <BusinessesSection content={businesses} />
      <FeaturedProjectsSection content={featuredProjects} />
      <EnergyCapacitySection content={energyCapacity} />
      <WhyChooseUsSection content={whyChooseUs} />
      <GoogleReviewsSection content={googleReviews} />
      <BlogsInsightsSection content={blogsInsights} />
      <FaqSection content={faqSection} />
    </main>
  );
}
