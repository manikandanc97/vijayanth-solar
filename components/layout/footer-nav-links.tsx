"use client";

import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavigationIcon } from "@/components/layout/navigation-icon";
import { cn } from "@/lib/utils/cn";
import type { NavigationIconName } from "@/types/content";

export interface FooterNavLinkItem {
  id: string;
  label: string;
  href: string;
  routeHref: string;
  icon?: NavigationIconName;
}

interface FooterNavLinksProps {
  items: FooterNavLinkItem[];
}

function isRouteActive(pathname: string, routeHref: string): boolean {
  if (routeHref === "/") return pathname === "/";
  return pathname === routeHref || pathname.startsWith(`${routeHref}/`);
}

export function FooterNavLinks({ items }: FooterNavLinksProps) {
  const pathname = usePathname();

  return (
    <ul className="flex flex-col gap-1 lg:gap-3">
      {items.map((item) => {
        const isActive = isRouteActive(pathname, item.routeHref);

        return (
          <li key={item.id}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group inline-flex min-h-touch items-center gap-2 rounded-sm text-body transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:min-h-0",
                isActive
                  ? "font-semibold text-cream"
                  : "text-text-inverse-muted hover:text-coral",
              )}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-coral/15 text-coral ring-1 ring-coral/35"
                >
                  {item.icon ? (
                    <NavigationIcon name={item.icon} className="h-4 w-4" />
                  ) : (
                    <WindTurbineIcon className="h-4 w-4" />
                  )}
                </span>
              ) : null}
              <span className="whitespace-nowrap">{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
