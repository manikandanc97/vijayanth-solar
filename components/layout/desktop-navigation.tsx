"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { NavigationIcon } from "@/components/layout/navigation-icon";
import { cn } from "@/lib/utils/cn";
import type { NavigationItem } from "@/types/content";

interface DesktopNavigationProps {
  items: NavigationItem[];
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNavigation({ items }: DesktopNavigationProps) {
  const pathname = usePathname();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const hoverGuardTimerRef = useRef<number | null>(null);
  const justOpenedByHoverRef = useRef(false);
  const menuIdPrefix = useId();

  function clearHoverGuard() {
    justOpenedByHoverRef.current = false;
    if (hoverGuardTimerRef.current !== null) {
      window.clearTimeout(hoverGuardTimerRef.current);
      hoverGuardTimerRef.current = null;
    }
  }

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function handleMenuMouseEnter(id: string) {
    clearCloseTimer();
    if (openMenuId !== id) {
      clearHoverGuard();
      justOpenedByHoverRef.current = true;
      hoverGuardTimerRef.current = window.setTimeout(() => {
        justOpenedByHoverRef.current = false;
        hoverGuardTimerRef.current = null;
      }, 400);
    }
    setOpenMenuId(id);
  }

  function handleMenuMouseLeave() {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenuId(null);
      closeTimerRef.current = null;
    }, 120);
  }

  useEffect(() => {
    return () => {
      clearCloseTimer();
      clearHoverGuard();
    };
  }, []);

  useEffect(() => {
    if (!openMenuId) return;

    function handlePointerDown(event: PointerEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const closingId = openMenuId;
        setOpenMenuId(null);
        if (closingId) {
          triggerRefs.current[closingId]?.focus();
        }
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenuId]);

  function handleTriggerKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    item: NavigationItem,
  ) {
    if (event.key === "ArrowDown" && item.children?.length) {
      event.preventDefault();
      setOpenMenuId(item.id);
      requestAnimationFrame(() => {
        itemRefs.current[0]?.focus();
      });
    }
  }

  function handleDropdownKeyDown(
    event: React.KeyboardEvent<HTMLDivElement>,
    parentId: string,
    count: number,
  ) {
    const activeIndex = itemRefs.current.findIndex(
      (el) => el === document.activeElement,
    );

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = activeIndex < count - 1 ? activeIndex + 1 : 0;
      itemRefs.current[nextIndex]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevIndex = activeIndex > 0 ? activeIndex - 1 : count - 1;
      itemRefs.current[prevIndex]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      itemRefs.current[count - 1]?.focus();
    } else if (event.key === "Tab") {
      // Allow natural tabbing; close if leaving the last or first item via blur handler
      const isShift = event.shiftKey;
      if (
        (isShift && activeIndex === 0) ||
        (!isShift && activeIndex === count - 1)
      ) {
        setOpenMenuId(null);
      }
      void parentId;
    }
  }

  return (
    <nav
      ref={navRef}
      aria-label="Primary navigation"
      className="hidden items-center lg:flex"
    >
      <ul className="flex items-center gap-1 xl:gap-2">
        {items.map((item) => {
          const hasChildren = Boolean(item.children?.length);
          const isOpen = openMenuId === item.id;
          const isActive = isRouteActive(pathname, item.href);
          const panelId = `${menuIdPrefix}-${item.id}`;

          if (hasChildren && item.children) {
            const children = item.children;
            return (
              <li
                key={item.id}
                className="relative"
                onMouseEnter={() => handleMenuMouseEnter(item.id)}
                onMouseLeave={handleMenuMouseLeave}
              >
                <button
                  ref={(el) => {
                    triggerRefs.current[item.id] = el;
                  }}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => {
                    if (justOpenedByHoverRef.current) {
                      clearHoverGuard();
                      return;
                    }
                    clearHoverGuard();
                    setOpenMenuId((prev) =>
                      prev === item.id ? null : item.id,
                    );
                  }}
                  onKeyDown={(event) => handleTriggerKeyDown(event, item)}
                  className={cn(
                    "group relative inline-flex min-h-touch items-center gap-1.5 rounded-button px-3 text-sm whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring xl:px-4",
                    isActive || isOpen
                      ? "font-semibold text-heading-accent"
                      : "font-medium text-forest hover:text-heading-accent",
                  )}
                >
                  <span className="relative inline-grid">
                    <span className="col-start-1 row-start-1">
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className="invisible col-start-1 row-start-1 font-semibold"
                    >
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute top-full left-1/2 mt-1.5 h-0.75 w-6 -translate-x-1/2 rounded-full bg-coral transition-all duration-200 ease-out",
                        isActive
                          ? "scale-x-100 opacity-100"
                          : "scale-x-0 opacity-0",
                      )}
                    />
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-4 w-4 shrink-0 transition-all duration-200",
                      isActive || isOpen
                        ? "text-heading-accent"
                        : "text-forest group-hover:text-heading-accent",
                      isOpen && "rotate-180",
                    )}
                  />
                </button>

                {isOpen ? (
                  <div className="absolute top-full left-1/2 z-50 w-80 -translate-x-1/2 pt-4">
                    <div
                      id={panelId}
                      role="group"
                      aria-label={item.label}
                      onKeyDown={(event) =>
                        handleDropdownKeyDown(event, item.id, children.length)
                      }
                      className="rounded-card border border-subtle bg-cream p-2 shadow-floating"
                    >
                      <ul className="flex flex-col gap-1">
                        {children.map((child, index) => {
                          const isChildActive = isRouteActive(
                            pathname,
                            child.href,
                          );
                          return (
                            <li key={child.id}>
                              <Link
                                ref={(el) => {
                                  itemRefs.current[index] = el;
                                }}
                                href={child.href}
                                aria-current={
                                  isChildActive ? "page" : undefined
                                }
                                onClick={() => setOpenMenuId(null)}
                                className="group flex items-start gap-3 rounded-button p-3 text-forest transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                              >
                                {child.icon ? (
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-button border transition-colors duration-200",
                                      isChildActive
                                        ? "border-forest bg-forest text-cream"
                                        : "border-subtle bg-surface-white text-forest group-hover:border-forest group-hover:bg-forest group-hover:text-cream",
                                    )}
                                  >
                                    <NavigationIcon
                                      name={child.icon}
                                      className="h-5 w-5"
                                    />
                                  </span>
                                ) : null}
                                <span className="flex flex-col">
                                  <span
                                    className={cn(
                                      "relative inline-grid w-fit text-sm leading-snug transition-colors duration-200",
                                      isChildActive
                                        ? "font-semibold text-heading-accent"
                                        : "font-medium text-forest group-hover:text-heading-accent",
                                    )}
                                  >
                                    <span className="col-start-1 row-start-1">
                                      {child.label}
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className="invisible col-start-1 row-start-1 font-semibold"
                                    >
                                      {child.label}
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className={cn(
                                        "pointer-events-none absolute top-full left-1/2 mt-1.5 h-0.75 w-6 -translate-x-1/2 rounded-full bg-coral transition-all duration-200 ease-out",
                                        isChildActive
                                          ? "scale-x-100 opacity-100"
                                          : "scale-x-0 opacity-0",
                                      )}
                                    />
                                  </span>
                                  {child.description ? (
                                    <span className="mt-2.5 text-xs leading-relaxed text-text-secondary">
                                      {child.description}
                                    </span>
                                  ) : null}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          }

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setOpenMenuId(null)}
                className={cn(
                  "relative inline-flex min-h-touch items-center rounded-button px-3 text-sm whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring xl:px-4",
                  isActive
                    ? "font-semibold text-heading-accent"
                    : "font-medium text-forest hover:text-heading-accent",
                )}
              >
                <span className="relative inline-grid">
                  <span className="col-start-1 row-start-1">{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="invisible col-start-1 row-start-1 font-semibold"
                  >
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute top-full left-1/2 mt-1.5 h-0.75 w-6 -translate-x-1/2 rounded-full bg-coral transition-all duration-200 ease-out",
                      isActive
                        ? "scale-x-100 opacity-100"
                        : "scale-x-0 opacity-0",
                    )}
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
