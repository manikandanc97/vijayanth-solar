import { AboutSection } from "@/components/sections/home/about-section";
import { BusinessesSection } from "@/components/sections/home/businesses-section";
import { ContactSection } from "@/components/sections/home/contact-section";
import { EnergyCapacitySection } from "@/components/sections/home/energy-capacity-section";
import { FeaturedProjectsSection } from "@/components/sections/home/featured-projects-section";
import { HeroSection } from "@/components/sections/home/hero-section";
import { WhyChooseUsSection } from "@/components/sections/home/why-choose-us-section";
import {
  getAboutContent,
  getBusinessesContent,
  getContactSectionContent,
  getEnergyCapacityContent,
  getFeaturedProjectsContent,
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
    contactSection,
  ] = await Promise.all([
    getHeroContent(),
    getAboutContent(),
    getBusinessesContent(),
    getFeaturedProjectsContent(),
    getEnergyCapacityContent(),
    getWhyChooseUsContent(),
    getContactSectionContent(),
  ]);

  return (
    <main id="main-content" className="flex flex-1 flex-col">
      <HeroSection content={hero} />
      <AboutSection content={about} />
      <BusinessesSection content={businesses} />
      <FeaturedProjectsSection content={featuredProjects} />
      <EnergyCapacitySection content={energyCapacity} />
      <WhyChooseUsSection content={whyChooseUs} />
      <ContactSection content={contactSection} />
    </main>
  );
}
