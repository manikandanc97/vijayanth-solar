"use client";

import { Eye, EyeOff, FolderKanban, Layers, Pencil } from "lucide-react";
import Link from "next/link";
import { AdminPageHeader, StatusBadge } from "@/components/admin";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { Button } from "@/components/ui/button";
import type { BusinessListItem } from "@/services/admin-businesses.service";

function BusinessIcon({ slug }: { slug: string }) {
  if (slug === "solar-plant") {
    return (
      <SolarPanelIcon className="h-5 w-5 text-forest" aria-hidden="true" />
    );
  }
  if (slug === "wind-mill") {
    return (
      <WindTurbineIcon className="h-5 w-5 text-forest" aria-hidden="true" />
    );
  }
  return <PowerEnergyIcon className="h-5 w-5 text-forest" aria-hidden="true" />;
}

export function AdminBusinessesListView({
  businesses,
}: {
  businesses: readonly BusinessListItem[];
}) {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Our Businesses" },
        ]}
        title="Our Businesses"
        description="Manage content for the three fixed renewable energy business pages: Solar Plant, Wind Mill, and Power Sales."
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {businesses.map((biz) => (
          <article
            key={biz.id}
            className="flex flex-col justify-between gap-5 rounded-card border border-subtle bg-surface-white p-5"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-button bg-cream">
                  <BusinessIcon slug={biz.slug} />
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {biz.is_placeholder ? (
                    <span className="rounded-full bg-warning-surface px-2.5 py-0.5 text-xs font-medium text-warning">
                      Provisional
                    </span>
                  ) : null}
                  <StatusBadge status={biz.status} />
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-wider text-coral-accessible uppercase">
                  {biz.category_label || "Core Business"}
                </p>
                <h2 className="font-display text-lg font-semibold text-forest">
                  {biz.title}
                </h2>
                <p className="line-clamp-3 text-supporting text-text-secondary">
                  {biz.summary || biz.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 border-t border-subtle pt-3 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  {biz.feature_count} structured items
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
                  {biz.project_count} projects
                </span>
                <span className="inline-flex items-center gap-1.5">
                  {biz.is_visible ? (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Visible
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      Hidden
                    </>
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-subtle pt-4">
              <span className="truncate font-mono text-xs text-text-secondary">
                /businesses/{biz.slug}
              </span>
              <Button asChild variant="coral" size="sm">
                <Link href={`/admin/businesses/${biz.slug}`}>
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Edit Content
                </Link>
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
