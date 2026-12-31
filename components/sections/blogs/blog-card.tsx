import { Calendar, Clock } from "lucide-react";
import Link from "next/link";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { BlogArticle } from "@/types/content";

export interface BlogCardProps {
  article: BlogArticle;
  readMoreLabel?: string;
}

/**
 * Reusable editorial article card shared between the /blogs listing grid
 * and the Related Articles section on /blogs/[slug].
 */
export function BlogCard({
  article,
  readMoreLabel = "Read Article",
}: BlogCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-subtle bg-surface-white transition-colors duration-200 hover:border-forest/35">
      <Link
        href={article.href}
        tabIndex={-1}
        aria-hidden="true"
        className="block overflow-hidden bg-muted"
      >
        <ParallaxHoverImage>
          <ResponsiveImage
            src={article.image.src}
            alt={article.image.alt}
            fill
            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 400px"
            frameClassName="aspect-project-card w-full rounded-none bg-muted"
            className="object-cover"
          />
        </ParallaxHoverImage>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-supporting text-text-secondary">
          <span className="text-eyebrow font-sans font-semibold text-heading-accent">
            {article.category}
          </span>
          <span
            aria-hidden="true"
            className="h-1 w-1 shrink-0 rounded-full bg-subtle"
          />
          <time
            dateTime={article.publishedAt}
            className="inline-flex items-center gap-1.5"
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{article.dateLabel}</span>
          </time>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{article.readingTimeLabel}</span>
          </span>
        </div>

        <h3 className="text-feature-title font-display font-semibold text-balance text-forest">
          <Link
            href={article.href}
            className="rounded-sm transition-colors duration-200 hover:text-heading-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {article.title}
          </Link>
        </h3>

        <p className="text-body text-pretty text-text-secondary">
          {article.excerpt}
        </p>

        <div className="mt-auto pt-3">
          <Link
            href={article.href}
            className="inline-flex min-h-touch items-center gap-2 rounded-sm text-supporting font-sans font-semibold text-forest transition-colors duration-200 hover:text-heading-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:min-h-0"
          >
            <span>{readMoreLabel}</span>
            <SignatureArrowIcon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          </Link>
        </div>
      </div>
    </article>
  );
}
