import type { HeaderCtaConfig, NavigationItem } from "@/types/content";

/**
 * Shared navigation configuration — single source of truth for desktop and mobile navigation.
 * Inner routes marked `isPendingRoute: true` will be created in later implementation steps.
 */
export const primaryNavigation: NavigationItem[] = [
  { id: "nav-home", label: "Home", href: "/" },
  {
    id: "nav-about",
    label: "About Us",
    href: "/about",
    isPendingRoute: true,
  },
  {
    id: "nav-businesses",
    label: "Our Businesses",
    href: "/businesses",
    isPendingRoute: true,
    children: [
      {
        id: "nav-solar-plant",
        label: "Solar Plant",
        href: "/businesses/solar-plant",
        description: "Utility-scale, commercial, and industrial solar plants.",
        icon: "solar",
        isPendingRoute: true,
      },
      {
        id: "nav-wind-mill",
        label: "Wind Mill",
        href: "/businesses/wind-mill",
        description: "Wind power generation and renewable energy assets.",
        icon: "wind",
        isPendingRoute: true,
      },
      {
        id: "nav-power-sales",
        label: "Power Sales",
        href: "/businesses/power-sales",
        description: "Clean power supply and grid-connected energy sales.",
        icon: "power",
        isPendingRoute: true,
      },
    ],
  },
  {
    id: "nav-projects",
    label: "Projects",
    href: "/projects",
    isPendingRoute: true,
  },
  {
    id: "nav-blogs",
    label: "Blogs",
    href: "/blogs",
    isPendingRoute: true,
  },
  {
    id: "nav-contact",
    label: "Contact",
    href: "/contact",
    isPendingRoute: true,
  },
];

export const headerCta: HeaderCtaConfig = {
  label: "Contact",
  href: "/contact",
  isPendingRoute: true,
};
