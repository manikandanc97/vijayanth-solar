import type { Metadata } from "next";
import { Calendar, Clock } from "lucide-react";
import { notFound } from "next/navigation";
import { InnerPageHero } from "@/components/layout/inner-page-hero";
import { BlogArticleBody } from "@/components/sections/blogs/blog-article-body";
import {
  getBlogArticleBySlug,
  getRelatedBlogArticles,
} from "@/services/content.service";

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Dynamic CMS blog route: allows newly published slugs to resolve on demand
 * without rebuilding and returns real HTTP 404 responses for unpublished or
 * archived articles. Data reads are still cached via `"use cache"`.
 */
export const instant = false;

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getBlogArticleBySlug(slug);

  if (!article) {
    return {
      title: "Article Not Found",
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: article.href,
    },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      ...(article.image.src
        ? {
            images: [
              {
                url: article.image.src,
                alt: article.image.alt,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const article = await getBlogArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = await getRelatedBlogArticles(article.slug, 3);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="footer-curtain relative z-10 flex flex-1 flex-col overflow-x-clip bg-cream"
    >
      <InnerPageHero
        id="blog-detail-hero"
        content={{
          eyebrow: "Insights Article",
          heading: article.title,
          description: article.excerpt,
          breadcrumbs: [
            { label: "Home", href: "/" },
            { label: "Blogs & Insights", href: "/blogs" },
            { label: article.title },
          ],
          image: article.heroImage ?? article.image,
        }}
        metaSlot={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-supporting text-cream/90">
            <span className="inline-flex items-center rounded-full border border-cream/30 bg-dark/50 px-3 py-1 text-eyebrow font-semibold text-cream">
              {article.category}
            </span>
            <time
              dateTime={article.publishedAt}
              className="inline-flex items-center gap-1.5"
            >
              <Calendar
                className="h-4 w-4 shrink-0 text-coral"
                aria-hidden="true"
              />
              <span>{article.dateLabel}</span>
            </time>
            <span
              aria-hidden="true"
              className="hidden h-1 w-1 shrink-0 rounded-full bg-cream/40 sm:inline-block"
            />
            <span className="inline-flex items-center gap-1.5">
              <Clock
                className="h-4 w-4 shrink-0 text-coral"
                aria-hidden="true"
              />
              <span>{article.readingTimeLabel}</span>
            </span>
          </div>
        }
      />

      <BlogArticleBody article={article} relatedArticles={relatedArticles} />
    </main>
  );
}
