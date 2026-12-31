import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { BlogListingGrid } from "@/components/sections/blogs/blog-listing-grid";
import {
  getBlogArticles,
  getBlogsPageContent,
} from "@/services/content.service";

export const metadata: Metadata = {
  title: "Blogs & Insights",
  description:
    "Read editorial perspectives from Vidhyan Cosmic Powers on solar power plants, wind energy infrastructure, renewable power supply, and sustainability.",
  alternates: {
    canonical: "/blogs",
  },
};

export default async function BlogsPage() {
  const [pageContent, articles] = await Promise.all([
    getBlogsPageContent(),
    getBlogArticles(),
  ]);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero content={pageContent.hero} id="blogs-hero" />

      <Section
        id="blogs-listing"
        surface="cream"
        spacing="default"
        aria-labelledby="blogs-listing-heading"
        className="rounded-none"
      >
        <Container className="flex flex-col gap-8 lg:gap-10">
          <SectionHeading
            as="h2"
            id="blogs-listing-heading"
            eyebrow={pageContent.eyebrow}
            title={pageContent.heading}
            accent={pageContent.headingAccent}
            description={pageContent.description}
            layout="split"
            surface="light"
          />

          <BlogListingGrid
            articles={articles}
            categories={pageContent.categories}
            readMoreLabel={pageContent.readMoreLabel}
            pageSize={6}
          />
        </Container>
      </Section>
    </main>
  );
}
