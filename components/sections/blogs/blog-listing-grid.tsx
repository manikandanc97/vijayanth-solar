"use client";

import { ChevronLeft, ChevronRight, Leaf, Newspaper } from "lucide-react";
import { useState } from "react";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { BlogCard } from "@/components/sections/blogs/blog-card";
import { cn } from "@/lib/utils/cn";
import type { BlogArticle, BlogCategory } from "@/types/content";

type FilterCategory = "All" | BlogCategory;

export const DEFAULT_BLOGS_PER_PAGE = 6;

export interface BlogListingGridProps {
  articles: BlogArticle[];
  categories: readonly FilterCategory[];
  readMoreLabel: string;
  pageSize?: number;
}

function CategoryIcon({ category }: { category: FilterCategory }) {
  switch (category) {
    case "Solar Energy":
      return <SolarPanelIcon className="h-4.5 w-4.5 shrink-0" />;
    case "Wind Energy":
      return <WindTurbineIcon className="h-4.5 w-4.5 shrink-0" />;
    case "Power Supply":
      return <PowerEnergyIcon className="h-4.5 w-4.5 shrink-0" />;
    case "Sustainability":
      return <Leaf className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />;
    default:
      return <Newspaper className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />;
  }
}

/**
 * Minimal client-side category filter paired with the balanced 2-column article grid.
 * Automatically reveals pagination controls when matching articles exceed `pageSize`.
 */
export function BlogListingGrid({
  articles,
  categories,
  readMoreLabel,
  pageSize = DEFAULT_BLOGS_PER_PAGE,
}: BlogListingGridProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("All");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredArticles =
    selectedCategory === "All"
      ? articles
      : articles.filter((article) => article.category === selectedCategory);

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedArticles = filteredArticles.slice(
    startIndex,
    startIndex + pageSize,
  );

  function handleCategoryChange(category: FilterCategory) {
    setSelectedCategory(category);
    setCurrentPage(1);
  }

  function handlePageChange(nextPage: number) {
    const clampedPage = Math.min(Math.max(nextPage, 1), totalPages);
    setCurrentPage(clampedPage);
    if (typeof window !== "undefined") {
      const target = document.getElementById("blogs-listing");
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      target?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      <div
        role="group"
        aria-label="Filter articles by category"
        className="flex flex-wrap items-center gap-2.5 sm:gap-3"
      >
        {categories.map((category) => {
          const isActive = selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleCategoryChange(category)}
              className={cn(
                "inline-flex min-h-touch items-center gap-2 rounded-button border px-4 text-button whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                isActive
                  ? "border-forest bg-forest text-cream"
                  : "border-subtle bg-surface-white text-forest hover:border-forest hover:bg-muted",
              )}
            >
              <CategoryIcon category={category} />
              <span>{category}</span>
            </button>
          );
        })}
      </div>

      {paginatedArticles.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {paginatedArticles.map((article) => (
            <BlogCard
              key={article.id}
              article={article}
              readMoreLabel={readMoreLabel}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-card border border-subtle bg-surface-white p-8 text-center">
          <p className="text-body text-text-secondary">
            No articles are currently published under {selectedCategory}.
          </p>
        </div>
      )}

      {totalPages > 1 ? (
        <nav
          aria-label="Blog pagination"
          className="flex flex-wrap items-center justify-between gap-4 border-t border-subtle pt-6"
        >
          <p className="text-supporting text-text-secondary">
            Page {safePage} of {totalPages}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => handlePageChange(safePage - 1)}
              className="inline-flex min-h-touch items-center gap-1.5 rounded-button border border-subtle bg-surface-white px-4 text-button text-forest transition-colors duration-200 hover:border-forest hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-1.5">
              {pageNumbers.map((page) => {
                const isCurrent = page === safePage;
                return (
                  <button
                    key={page}
                    type="button"
                    aria-label={`Go to page ${page}`}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => handlePageChange(page)}
                    className={cn(
                      "inline-flex min-h-touch min-w-touch items-center justify-center rounded-button border text-button transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                      isCurrent
                        ? "border-forest bg-forest text-cream"
                        : "border-subtle bg-surface-white text-forest hover:border-forest hover:bg-muted",
                    )}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => handlePageChange(safePage + 1)}
              className="inline-flex min-h-touch items-center gap-1.5 rounded-button border border-subtle bg-surface-white px-4 text-button text-forest transition-colors duration-200 hover:border-forest hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
