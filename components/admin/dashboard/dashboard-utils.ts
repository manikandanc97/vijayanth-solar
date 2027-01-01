import type { RecentContentUpdate } from "@/services/admin-dashboard.service";

export const ENTITY_LABELS: Record<RecentContentUpdate["entity"], string> = {
  project: "Project",
  blog: "Blog Post",
  page: "Page",
};

export function formatDashboardDateTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "Unknown";
  }
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

export function formatShortDateTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "Unknown";
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsed);
}

export function formatTableName(name: string): string {
  const normalized = name.trim().toLowerCase();
  const knownLabels: Record<string, string> = {
    projects: "Projects",
    project_images: "Project Images",
    blogs: "Blog Posts",
    blog_categories: "Blog Categories",
    pages: "Website Pages",
    page_sections: "Page Sections",
    businesses: "Our Businesses",
    business_features: "Business Features",
    enquiries: "Enquiries",
    media_assets: "Media Library",
    faqs: "FAQs",
    reviews: "Reviews",
    site_settings: "Site Settings",
    navigation_items: "Navigation",
    social_links: "Social Links",
  };
  if (knownLabels[normalized]) {
    return knownLabels[normalized];
  }
  return name.replaceAll("_", " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatActionLabel(action: string): string {
  const normalized = action.trim().toLowerCase();
  const knownActions: Record<string, string> = {
    create: "Created",
    update: "Updated",
    delete: "Deleted",
    publish: "Published",
    unpublish: "Unpublished",
    archive: "Archived",
    status_change: "Changed status",
    upload: "Uploaded",
  };
  if (knownActions[normalized]) {
    return knownActions[normalized];
  }
  return action.replaceAll("_", " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function getContentEditHref(row: RecentContentUpdate): string | null {
  if (row.entity === "project") {
    return `/admin/projects/${row.id}/edit`;
  }
  if (row.entity === "blog") {
    return `/admin/blogs/${row.id}/edit`;
  }
  if (row.entity === "page") {
    switch (row.slug) {
      case "home":
        return "/admin/homepage";
      case "about":
        return "/admin/about";
      case "contact":
        return "/admin/contact";
      case "businesses":
        return "/admin/businesses";
      default:
        return null;
    }
  }
  return null;
}

export function safePercent(part: number, total: number): number {
  if (total <= 0 || part <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((part / total) * 100));
}
