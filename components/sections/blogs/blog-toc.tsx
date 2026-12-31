"use client";

import { ChevronDown, ListTree } from "lucide-react";
import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/animations/gsap";
import type { TocHeadingItem } from "@/lib/utils/blog-editorial";
import { cn } from "@/lib/utils/cn";

export interface BlogTocProps {
  items: TocHeadingItem[];
  variant: "desktop" | "mobile";
}

/**
 * Compact "In This Article" table of contents.
 * - Highlights active section using the design system heading accent token.
 * - Smoothly scrolls to anchors with sticky-header offset.
 * - Collapsible on mobile/tablet; always visible in the desktop sticky sidebar.
 */
export function BlogToc({ items, variant }: BlogTocProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-112px 0px -60% 0px",
        threshold: 0,
      },
    );

    for (const el of elements) observer.observe(el);

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    setActiveId(id);

    const headerOffset = 104;
    const top =
      target.getBoundingClientRect().top + window.scrollY - headerOffset;

    window.scrollTo({
      top: Math.max(top, 0),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });

    if (window.history.replaceState) {
      window.history.replaceState(null, "", `#${id}`);
    }

    if (variant === "mobile") {
      setIsOpen(false);
    }
  };

  const navList = (
    <ol className="flex flex-col border-l border-subtle">
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={(event) => handleAnchorClick(event, item.id)}
              aria-current={isActive ? "location" : undefined}
              className={cn(
                "-ml-px flex min-h-touch items-center border-l-2 py-2 pl-4 text-supporting leading-snug transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:min-h-0 lg:py-2",
                isActive
                  ? "border-heading-accent font-semibold text-coral-accessible"
                  : "border-transparent font-medium text-text-secondary hover:border-forest/40 hover:text-forest",
              )}
            >
              {item.text}
            </a>
          </li>
        );
      })}
    </ol>
  );

  if (variant === "mobile") {
    return (
      <div className="rounded-card border border-subtle bg-muted lg:hidden">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="mobile-article-toc"
          className="flex min-h-touch w-full items-center justify-between gap-3 px-5 py-3.5 text-left text-supporting font-display font-semibold text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <span className="inline-flex items-center gap-2.5">
            <ListTree
              className="h-4.5 w-4.5 shrink-0 text-heading-accent"
              aria-hidden="true"
            />
            <span>In This Article</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-4.5 w-4.5 shrink-0 text-forest transition-transform duration-200 motion-reduce:transition-none",
              isOpen && "rotate-180",
            )}
          />
        </button>

        {isOpen ? (
          <nav
            id="mobile-article-toc"
            aria-label="In This Article"
            className="border-t border-subtle px-5 pt-3 pb-4"
          >
            {navList}
          </nav>
        ) : null}
      </div>
    );
  }

  return (
    <div className="rounded-card border border-subtle bg-muted p-6">
      <p className="mb-4 inline-flex items-center gap-2 text-eyebrow text-text-secondary">
        <span
          aria-hidden="true"
          className="inline-block h-2 w-2 shrink-0 rounded-full bg-coral"
        />
        <span>In This Article</span>
      </p>
      <nav aria-label="In This Article">{navList}</nav>
    </div>
  );
}
