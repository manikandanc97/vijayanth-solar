import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ContentUnavailable } from "@/components/layout/content-unavailable";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { BlogListingGrid } from "@/components/sections/blogs/blog-listing-grid";
import { getBlogArticles, getBlogsPageContent } from "@/services/content/blogs";
import { getPublicPageSeo } from "@/services/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublicPageSeo("blogs");
  return {
    title: seo?.seoTitle ?? "Blogs & Insights",
    ...(seo?.seoDescription ? { description: seo.seoDescription } : {}),
    alternates: {
      canonical: seo?.canonicalPath ?? "/blogs",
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

export default async function BlogsPage() {
  const [pageContent, articles] = await Promise.all([
    getBlogsPageContent(),
    getBlogArticles(),
  ]);

  if (!pageContent && articles.length === 0) {
    return <ContentUnavailable title="Blogs & Insights" />;
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      {pageContent ? (
        <InnerPageHero content={pageContent.hero} id="blogs-hero" />
      ) : null}

      <Section
        id="blogs-listing"
        surface="cream"
        spacing="default"
        aria-labelledby="blogs-listing-heading"
        className="rounded-none"
      >
        <Container className="flex flex-col gap-8 lg:gap-10">
          <SectionHeading
            as={pageContent ? "h2" : "h1"}
            id="blogs-listing-heading"
            eyebrow={pageContent?.eyebrow ?? "Editorial Insights"}
            title={pageContent?.heading ?? "Blogs &"}
            accent={pageContent?.headingAccent ?? "Insights"}
            description={pageContent?.description ?? ""}
            layout="split"
            surface="light"
          />

          {articles.length > 0 ? (
            <BlogListingGrid
              articles={articles}
              categories={pageContent?.categories ?? ["All"]}
              readMoreLabel={pageContent?.readMoreLabel ?? "Read Article"}
              pageSize={6}
            />
          ) : (
            <p className="py-12 text-center text-body text-text-secondary">
              No published articles are available yet. Please check back soon.
            </p>
          )}
        </Container>
      </Section>
    </main>
  );
}
