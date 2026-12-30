"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent } from "react";
import { ParallaxHoverImage } from "@/components/animations/parallax-hover-image";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { cn } from "@/lib/utils/cn";
import type {
  BusinessShowcaseIconName,
  BusinessShowcaseItem,
} from "@/types/content";

export interface BusinessesAccordionProps {
  items: BusinessShowcaseItem[];
}

function BusinessCategoryIcon({
  icon,
  className,
}: {
  icon: BusinessShowcaseIconName;
  className?: string;
}) {
  if (icon === "solar") {
    return <SolarPanelIcon className={cn("h-5 w-5", className)} />;
  }
  if (icon === "wind") {
    return <WindTurbineIcon className={cn("h-5 w-5", className)} />;
  }
  return <PowerEnergyIcon className={cn("h-5 w-5", className)} />;
}

/**
 * Industry-standard interactive image accordion for Section 04 — Our Businesses.
 * - Desktop: horizontal expandable panels (~61.5% active, ~19.2% each inactive).
 * - Mobile & Tablet: vertical expandable accordion.
 * - Auto-advances every 5.5s with a synchronized progress bar.
 * - Pauses on hover, keyboard focus, hidden tab, scrolled off-screen, reduced-motion,
 *   or explicit Pause/Play toggle (WCAG 2.2.2 Pause, Stop, Hide).
 */
export function BusinessesAccordion({ items }: BusinessesAccordionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const segmentRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const totalCount = items.length;
  const activeItem = items[activeIndex] ?? items[0];

  const isAutoPlaying =
    totalCount > 1 &&
    !isHovered &&
    !isKeyboardFocused &&
    !isTabHidden &&
    isInView &&
    !prefersReducedMotion;

  // Detect prefers-reduced-motion dynamically
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  // Pause auto-advance when browser tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabHidden(document.visibilityState === "hidden");
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Pause auto-advance when section is scrolled out of view
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const selectPanel = (nextIndex: number, focusSegment = false) => {
    const normalized = ((nextIndex % totalCount) + totalCount) % totalCount;
    setActiveIndex(normalized);
    setCycleKey((prev) => prev + 1);
    if (focusSegment) {
      segmentRefs.current[normalized]?.focus();
    }
  };

  // Advance seamlessly when the CSS progress bar completes (zero timer/UI drift)
  const handleProgressComplete = () => {
    if (!isAutoPlaying) {
      return;
    }
    setActiveIndex((prev) => (prev + 1) % totalCount);
    setCycleKey((prev) => prev + 1);
  };

  const handleNavigationKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
    focusSegment: boolean,
  ) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      selectPanel(index + 1, focusSegment);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectPanel(index - 1, focusSegment);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectPanel(0, focusSegment);
    } else if (event.key === "End") {
      event.preventDefault();
      selectPanel(totalCount - 1, focusSegment);
    }
  };

  if (!activeItem) {
    return null;
  }

  const handleFocusCapture = (event: FocusEvent<HTMLDivElement>) => {
    try {
      setIsKeyboardFocused(event.target.matches(":focus-visible"));
    } catch {
      setIsKeyboardFocused(false);
    }
  };

  const handleBlurCapture = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsKeyboardFocused(false);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setIsHovered(true);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") {
          setIsHovered(false);
        }
      }}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      className="flex flex-col gap-6 lg:gap-8"
    >
      {/* Expandable Image Panels: vertical stack on mobile/tablet, horizontal row on desktop */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Our Core Businesses interactive showcase"
        className="flex w-full flex-col gap-3 lg:h-businesses-accordion lg:flex-row lg:items-stretch lg:gap-4"
      >
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          const panelContentId = `business-panel-content-${item.slug}`;

          return (
            <article
              key={item.id}
              data-business-panel={item.slug}
              data-active={isActive}
              data-parallax-hover-trigger="true"
              className={cn(
                "business-panel-motion group relative w-full min-w-0 overflow-hidden rounded-md border bg-dark motion-reduce:transition-none lg:h-full",
                isActive
                  ? "min-h-business-panel-active border-forest/30 shadow-card lg:business-panel-active"
                  : "min-h-business-panel-collapsed border-subtle hover:border-coral/70 lg:business-panel-inactive",
              )}
            >
              <ParallaxHoverImage className="absolute inset-0">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  loading="eager"
                  quality={85}
                  sizes="(max-width: 1023px) 100vw, (max-width: 1279px) 62vw, 760px"
                  className="object-cover"
                />
              </ParallaxHoverImage>
              <div
                aria-hidden="true"
                className="business-panel-overlay pointer-events-none absolute inset-0"
              />

              {isActive ? (
                /* Expanded Panel Content (no wrapping button, keeps CTA link clean) */
                <div
                  id={panelContentId}
                  className="business-content-enter relative z-10 flex h-full min-h-business-panel-active flex-col justify-between gap-4 p-5 motion-reduce:animate-none lg:min-h-0 lg:p-8"
                >
                  {/* Top Row: Number Badge & Contextual Energy Icon */}
                  <div className="flex items-center gap-2 lg:gap-3">
                    <span className="rounded-full border border-cream/35 bg-dark/75 px-3 py-1 font-sans text-xs font-medium text-cream tabular-nums">
                      {item.number}
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream/25 bg-dark/75 text-coral lg:h-10 lg:w-10"
                    >
                      <BusinessCategoryIcon
                        icon={item.icon}
                        className="h-4.5 w-4.5 lg:h-5 lg:w-5"
                      />
                    </span>
                  </div>

                  {/* Bottom Content: Category Pill, Title, Description, Coral Circular CTA */}
                  <div className="flex flex-col gap-2 lg:gap-3">
                    <div className="inline-flex items-center gap-2 self-start rounded-full border border-cream/25 bg-dark/85 px-3 py-1">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                      />
                      <span className="font-sans text-xs font-medium tracking-widest text-cream uppercase">
                        {item.categoryLabel}
                      </span>
                    </div>

                    <h3 className="text-heading-3 font-display text-cream">
                      {item.title}
                    </h3>

                    <p className="max-w-md text-body text-pretty text-cream">
                      {item.description}
                    </p>

                    <div className="mt-1 border-t border-cream/20 pt-3 lg:pt-4">
                      <Link
                        href={item.ctaHref}
                        className="group/cta inline-flex min-h-touch w-full items-center justify-between gap-4 rounded-sm font-sans text-sm font-semibold text-cream transition-colors duration-150 ease-out hover:text-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral lg:text-base"
                      >
                        <span>{item.ctaLabel}</span>
                        <span
                          aria-hidden="true"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-coral text-coral-foreground transition-transform duration-150 ease-out group-hover/cta:scale-105 group-hover/cta:bg-coral-hover group-hover/cta:text-coral-foreground lg:h-10 lg:w-10"
                        >
                          <BusinessCategoryIcon
                            icon={item.icon}
                            className="h-4.5 w-4.5"
                          />
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                /* Collapsed Panel Trigger (semantic button for click, touch & keyboard) */
                <button
                  type="button"
                  aria-expanded={false}
                  aria-controls={panelContentId}
                  aria-label={`${item.title} — ${item.categoryLabel}`}
                  onClick={() => selectPanel(index)}
                  onKeyDown={(event) =>
                    handleNavigationKeyDown(event, index, false)
                  }
                  className="relative z-10 flex h-full min-h-business-panel-collapsed w-full cursor-pointer items-center justify-between gap-3 p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral lg:flex-col lg:items-stretch lg:justify-between lg:p-6"
                >
                  {/* Mobile/Tablet Collapsed Row */}
                  <span className="flex w-full min-w-0 items-center justify-between gap-3 lg:hidden">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="shrink-0 rounded-full border border-cream/35 bg-dark/75 px-2.5 py-1 font-sans text-xs font-medium text-cream tabular-nums">
                        {item.number}
                      </span>
                      <span className="truncate text-feature-title font-display text-cream">
                        {item.title}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cream/35 bg-dark/75 text-cream"
                    >
                      <Plus className="h-5 w-5" />
                    </span>
                  </span>

                  {/* Desktop Collapsed Top Row */}
                  <span className="hidden w-full items-center justify-between gap-2 lg:flex">
                    <span className="inline-flex items-center gap-2">
                      <span className="rounded-full border border-cream/35 bg-dark/75 px-3 py-1 font-sans text-xs font-medium text-cream tabular-nums">
                        {item.number}
                      </span>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream/25 bg-dark/75 text-coral"
                      >
                        <BusinessCategoryIcon icon={item.icon} />
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream/35 bg-dark/75 text-cream transition-colors duration-150 ease-out group-hover:border-coral group-hover:text-coral"
                    >
                      <Plus className="h-4.5 w-4.5" />
                    </span>
                  </span>

                  {/* Desktop Collapsed Bottom Title */}
                  <span className="hidden truncate text-card-title font-display text-cream lg:block">
                    {item.title}
                  </span>
                </button>
              )}
            </article>
          );
        })}
      </div>

      {/* Bottom Numbered Animated Progress Indicator + Pause/Play Control */}
      <div className="flex items-center justify-between gap-4 pt-1 lg:gap-6 lg:pt-2">
        <span
          aria-live={isAutoPlaying ? "off" : "polite"}
          className="shrink-0 font-sans text-sm font-medium text-forest tabular-nums"
        >
          {activeItem.number}
        </span>

        <div
          role="group"
          aria-label="Select business panel"
          className="grid flex-1 grid-cols-3 items-center gap-2 lg:gap-3"
        >
          {items.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  segmentRefs.current[index] = el;
                }}
                type="button"
                aria-label={`Show ${item.title}`}
                aria-pressed={isActive}
                onClick={() => selectPanel(index)}
                onKeyDown={(event) =>
                  handleNavigationKeyDown(event, index, true)
                }
                className="flex min-h-touch cursor-pointer items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                <span className="relative h-1 w-full overflow-hidden rounded-full bg-forest/20 transition-colors duration-150 ease-out hover:bg-forest/35">
                  {isActive ? (
                    <span
                      key={cycleKey}
                      onAnimationEnd={handleProgressComplete}
                      className={cn(
                        "block h-full w-full rounded-full bg-coral",
                        !prefersReducedMotion && "business-progress-fill",
                        !isAutoPlaying &&
                          !prefersReducedMotion &&
                          "business-progress-paused",
                      )}
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>

        <span className="shrink-0 font-sans text-sm font-medium text-forest tabular-nums">
          {String(totalCount).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
