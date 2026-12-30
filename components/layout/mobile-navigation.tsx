"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { SignatureArrowIcon } from "@/components/icons/signature-arrow-icon";
import { NavigationIcon } from "@/components/layout/navigation-icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { HeaderCtaConfig, NavigationItem } from "@/types/content";

interface MobileNavigationProps {
  items: NavigationItem[];
  cta: HeaderCtaConfig;
  companyName: string;
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileNavigation({
  items,
  cta,
  companyName,
}: MobileNavigationProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const submenuIdPrefix = useId();

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setExpandedId(null);
    }
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-button border border-subtle bg-cream text-forest transition-colors duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:hidden"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/50 backdrop-blur-xs lg:hidden" />
        <DialogPrimitive.Content className="fixed inset-x-4 top-24 z-50 flex max-h-mobile-menu flex-col overflow-y-auto rounded-card border border-subtle bg-cream p-5 text-forest shadow-floating focus:outline-none md:inset-x-8 md:top-28 lg:hidden">
          <div className="mb-4 flex items-center justify-between border-b border-subtle pb-3">
            <DialogPrimitive.Title className="font-display text-base font-semibold text-forest">
              {companyName}
              <span className="sr-only"> navigation menu</span>
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Navigate between pages and business categories.
            </DialogPrimitive.Description>
            <DialogPrimitive.Close
              aria-label="Close navigation menu"
              className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-button text-forest transition-colors duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <nav aria-label="Mobile primary navigation" className="flex flex-col">
            <ul className="flex flex-col gap-1">
              {items.map((item) => {
                const hasChildren = Boolean(item.children?.length);
                const isExpanded = expandedId === item.id;
                const isActive = isRouteActive(pathname, item.href);
                const panelId = `${submenuIdPrefix}-${item.id}`;

                if (hasChildren && item.children) {
                  return (
                    <li key={item.id} className="flex flex-col">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() =>
                          setExpandedId((prev) =>
                            prev === item.id ? null : item.id,
                          )
                        }
                        className={cn(
                          "flex min-h-touch w-full items-center justify-between rounded-button px-3 pt-2 pb-3 text-left text-base transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                          isActive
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
                            "h-4 w-4 shrink-0 transition-transform duration-200",
                            isActive ? "text-heading-accent" : "text-forest",
                            isExpanded && "rotate-180",
                          )}
                        />
                      </button>

                      {isExpanded ? (
                        <ul
                          id={panelId}
                          className="mt-1 mb-2 ml-3 flex flex-col gap-1 border-l border-subtle pl-3"
                        >
                          {item.children.map((child) => {
                            const isChildActive = isRouteActive(
                              pathname,
                              child.href,
                            );
                            return (
                              <li key={child.id}>
                                <Link
                                  href={child.href}
                                  aria-current={
                                    isChildActive ? "page" : undefined
                                  }
                                  onClick={() => handleOpenChange(false)}
                                  className={cn(
                                    "flex min-h-touch items-center gap-3 rounded-button px-3 pt-2 pb-3 text-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                                    isChildActive
                                      ? "font-semibold text-heading-accent"
                                      : "font-medium text-forest hover:text-heading-accent",
                                  )}
                                >
                                  {child.icon ? (
                                    <span
                                      aria-hidden="true"
                                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-button border border-subtle bg-surface-white text-forest"
                                    >
                                      <NavigationIcon
                                        name={child.icon}
                                        className="h-4 w-4"
                                      />
                                    </span>
                                  ) : null}
                                  <span className="relative inline-grid">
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
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </li>
                  );
                }

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleOpenChange(false)}
                      className={cn(
                        "flex min-h-touch items-center rounded-button px-3 pt-2 pb-3 text-base transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                        isActive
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
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-5 border-t border-subtle pt-4">
            <Button asChild variant="coral" className="w-full">
              <Link href={cta.href} onClick={() => handleOpenChange(false)}>
                <span>{cta.label}</span>
                <SignatureArrowIcon className="h-4.5 w-4.5" />
              </Link>
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
