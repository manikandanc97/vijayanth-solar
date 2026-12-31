export type AdminNavIconName =
  | "dashboard"
  | "settings"
  | "homepage"
  | "about"
  | "businesses"
  | "contact"
  | "projects"
  | "blogs"
  | "faqs"
  | "reviews"
  | "enquiries"
  | "media";

export interface AdminNavItem {
  id: string;
  label: string;
  href?: string;
  icon: AdminNavIconName;
  enabled: boolean;
  group: "overview" | "content" | "operations";
  description?: string;
}

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/admin",
    icon: "dashboard",
    enabled: true,
    group: "overview",
    description: "Overview of website content and activity",
  },
  {
    id: "settings",
    label: "Site Settings",
    href: "/admin/settings",
    icon: "settings",
    enabled: true,
    group: "content",
    description: "Branding, contact info, and SEO defaults",
  },
  {
    id: "homepage",
    label: "Homepage",
    href: "/admin/homepage",
    icon: "homepage",
    enabled: true,
    group: "content",
    description: "Hero, highlights, and homepage sections",
  },
  {
    id: "about",
    label: "About Us",
    href: "/admin/about",
    icon: "about",
    enabled: true,
    group: "content",
    description: "Company story, vision, and values",
  },
  {
    id: "businesses",
    label: "Our Businesses",
    href: "/admin/businesses",
    icon: "businesses",
    enabled: true,
    group: "content",
    description: "Solar Plant, Wind Mill, and Power Sales",
  },
  {
    id: "contact",
    label: "Contact Page",
    href: "/admin/contact",
    icon: "contact",
    enabled: true,
    group: "content",
    description: "Contact hero, form labels, and location",
  },
  {
    id: "projects",
    label: "Projects",
    href: "/admin/projects",
    icon: "projects",
    enabled: true,
    group: "content",
    description: "Portfolio entries and project statuses",
  },
  {
    id: "blogs",
    label: "Blogs",
    href: "/admin/blogs",
    icon: "blogs",
    enabled: true,
    group: "content",
    description: "Articles, insights, and publishing status",
  },
  {
    id: "faqs",
    label: "FAQs",
    href: "/admin/faqs",
    icon: "faqs",
    enabled: true,
    group: "content",
    description: "Frequently asked questions",
  },
  {
    id: "reviews",
    label: "Reviews",
    href: "/admin/reviews",
    icon: "reviews",
    enabled: true,
    group: "content",
    description: "Customer testimonials and ratings",
  },
  {
    id: "enquiries",
    label: "Enquiries",
    href: "/admin/enquiries",
    icon: "enquiries",
    enabled: true,
    group: "operations",
    description: "Incoming contact and quote requests",
  },
  {
    id: "media",
    label: "Media Library",
    href: "/admin/media",
    icon: "media",
    enabled: true,
    group: "operations",
    description: "Images and uploaded website assets",
  },
] as const;

export const ADMIN_NAV_GROUPS: ReadonlyArray<{
  id: AdminNavItem["group"];
  label: string;
}> = [
  { id: "overview", label: "Overview" },
  { id: "content", label: "Content" },
  { id: "operations", label: "Operations" },
];
