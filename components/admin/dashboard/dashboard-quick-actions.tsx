import {
  FilePlus2,
  FolderPlus,
  ImagePlus,
  LayoutTemplate,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

const QUICK_ACTIONS = [
  {
    id: "homepage",
    label: "Edit Homepage",
    href: "/admin/homepage",
    icon: LayoutTemplate,
  },
  {
    id: "add-project",
    label: "Add Project",
    href: "/admin/projects/new",
    icon: FolderPlus,
  },
  {
    id: "create-blog",
    label: "Create Blog",
    href: "/admin/blogs/new",
    icon: FilePlus2,
  },
  {
    id: "media",
    label: "Upload Media",
    href: "/admin/media",
    icon: ImagePlus,
  },
  {
    id: "settings",
    label: "Site Settings",
    href: "/admin/settings",
    icon: Settings,
  },
] as const;

export function DashboardQuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="quick-actions-heading"
          className="text-feature-title font-display text-forest"
        >
          Quick Actions
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.id}
              href={action.href}
              className="group block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <Card
                variant="flat"
                padding="none"
                className="btn-sunex btn-sunex-light flex min-h-touch items-center gap-2.5 px-3.5 py-3 hover:border-forest"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-button bg-cream text-forest transition-colors duration-300 group-hover:bg-cream/15 group-hover:text-cream"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="truncate text-supporting font-medium">
                  {action.label}
                </span>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
