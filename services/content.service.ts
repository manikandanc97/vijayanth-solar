import { aboutPageContent } from "@/content/about";
import { blogArticlesContent, blogsPageContent } from "@/content/blogs";
import {
  powerSalesPageContent,
  solarPlantPageContent,
  windMillPageContent,
} from "@/content/businesses";
import {
  businessCategoriesContent,
  companyContent,
  contactContent,
  projectsContent,
  socialLinksContent,
} from "@/content/company";
import { contactPageContent } from "@/content/contact";
import {
  aboutContent,
  blogsInsightsContent,
  businessesContent,
  contactSectionContent,
  energyCapacitySectionContent,
  faqSectionContent,
  featuredProjectsSectionContent,
  googleReviewsContent,
  heroContent,
  whyChooseUsContent,
} from "@/content/home";
import { computeCapacitySummary } from "@/lib/utils/capacity";
import type {
  AboutContent,
  AboutPageContent,
  BlogArticle,
  BlogsInsightsContent,
  BlogsPageContent,
  BusinessCategory,
  BusinessSlug,
  BusinessesContent,
  CompanyInfo,
  ContactInfo,
  ContactPageContent,
  ContactSectionContent,
  EnergyCapacityContent,
  FaqSectionContent,
  FeaturedProjectsContent,
  GoogleReviewsContent,
  HeroContent,
  PowerSalesPageContent,
  ProjectRecord,
  SocialLink,
  SolarPlantPageContent,
  WhyChooseUsContent,
  WindMillPageContent,
} from "@/types/content";

/**
 * Phase 1 data-access boundary.
 * Server Components read from these functions instead of importing content files directly.
 * In Phase 2, swap implementations with Supabase-backed server queries without changing UI components.
 */

export async function getHeroContent(): Promise<HeroContent> {
  return heroContent;
}

export async function getAboutContent(): Promise<AboutContent> {
  return aboutContent;
}

export async function getBusinessesContent(): Promise<BusinessesContent> {
  return businessesContent;
}

export async function getCompanyInfo(): Promise<CompanyInfo> {
  return companyContent;
}

export async function getContactInfo(): Promise<ContactInfo> {
  return contactContent;
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  return socialLinksContent;
}

export async function getBusinessCategories(): Promise<BusinessCategory[]> {
  return businessCategoriesContent
    .filter((item) => item.published)
    .sort((a, b) => a.order - b.order);
}

export async function getProjects(): Promise<ProjectRecord[]> {
  return projectsContent.filter((item) => item.published);
}

export async function getFeaturedProjects(): Promise<ProjectRecord[]> {
  return projectsContent
    .filter((item) => item.published && item.featured)
    .sort((a, b) => a.order - b.order);
}

export async function getFeaturedProjectsContent(): Promise<FeaturedProjectsContent> {
  const projects = await getFeaturedProjects();
  return {
    ...featuredProjectsSectionContent,
    projects,
  };
}

export async function getEnergyCapacityContent(): Promise<EnergyCapacityContent> {
  const projects = await getProjects();
  const summary = computeCapacitySummary(projects);
  const { totalMeta, metricMeta, ...section } = energyCapacitySectionContent;

  return {
    ...section,
    totalInstalled: {
      ...totalMeta,
      ...summary.totalInstalled,
    },
    metrics: [
      {
        ...metricMeta.solar,
        ...summary.solarInstalled,
        scope: "installed",
        icon: "solar",
      },
      {
        ...metricMeta.wind,
        ...summary.windInstalled,
        scope: "installed",
        icon: "wind",
      },
      {
        ...metricMeta.ongoing,
        ...summary.ongoingPlanned,
        scope: "planned",
        icon: "power",
      },
    ],
  };
}

export async function getWhyChooseUsContent(): Promise<WhyChooseUsContent> {
  return whyChooseUsContent;
}

export async function getContactSectionContent(): Promise<ContactSectionContent> {
  const contact = await getContactInfo();
  return {
    ...contactSectionContent,
    contact,
  };
}

export async function getGoogleReviewsContent(): Promise<GoogleReviewsContent> {
  return googleReviewsContent;
}

export async function getBlogArticles(): Promise<BlogArticle[]> {
  return blogArticlesContent;
}

export async function getBlogArticleBySlug(
  slug: string,
): Promise<BlogArticle | null> {
  return blogArticlesContent.find((article) => article.slug === slug) ?? null;
}

export async function getRelatedBlogArticles(
  currentSlug: string,
  limit = 2,
): Promise<BlogArticle[]> {
  return blogArticlesContent
    .filter((article) => article.slug !== currentSlug)
    .slice(0, limit);
}

export async function getBlogsPageContent(): Promise<BlogsPageContent> {
  return blogsPageContent;
}

export async function getBlogsInsightsContent(): Promise<BlogsInsightsContent> {
  return {
    ...blogsInsightsContent,
    articles: blogArticlesContent.slice(0, 3),
  };
}

export async function getFaqSectionContent(): Promise<FaqSectionContent> {
  return faqSectionContent;
}

export async function getAboutPageContent(): Promise<AboutPageContent> {
  return aboutPageContent;
}

export async function getProjectsByCategory(
  category: BusinessSlug,
): Promise<ProjectRecord[]> {
  return projectsContent
    .filter((item) => item.published && item.category === category)
    .sort((a, b) => a.order - b.order);
}

export async function getSolarPlantPageContent(): Promise<SolarPlantPageContent> {
  return solarPlantPageContent;
}

export async function getWindMillPageContent(): Promise<WindMillPageContent> {
  return windMillPageContent;
}

export async function getPowerSalesPageContent(): Promise<PowerSalesPageContent> {
  return powerSalesPageContent;
}

export async function getContactPageContent(): Promise<ContactPageContent> {
  const [contact, socialLinks] = await Promise.all([
    getContactInfo(),
    getSocialLinks(),
  ]);

  return {
    ...contactPageContent,
    overview: {
      ...contactPageContent.overview,
      contact,
      socialLinks,
    },
  };
}
