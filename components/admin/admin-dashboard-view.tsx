"use client";

import {
  Clock,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutTemplate,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import type { AdminDashboardData } from "@/services/admin-dashboard.service";
import { AdminPageHeader } from "./admin-page-header";
import { ContentPublishingOverview } from "./dashboard/content-publishing-overview";
import { DashboardKpiCard } from "./dashboard/dashboard-kpi-card";
import { DashboardQuickActions } from "./dashboard/dashboard-quick-actions";
import { formatDashboardDateTime } from "./dashboard/dashboard-utils";
import { NeedsAttentionPanel } from "./dashboard/needs-attention-panel";
import { RecentActivityTimeline } from "./dashboard/recent-activity-timeline";
import { RecentContentCard } from "./dashboard/recent-content-card";
import { ErrorState } from "./error-state";
import { useAdminToast } from "./toast";

export interface AdminDashboardViewProps {
  displayRole: string;
  initialData: AdminDashboardData | null;
  initialError: string | null;
}

export function AdminDashboardView({
  displayRole,
  initialData,
  initialError,
}: AdminDashboardViewProps) {
  const { toast } = useAdminToast();
  const [data, setData] = useState<AdminDashboardData | null>(initialData);
  const [error, setError] = useState<string | null>(initialError);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshInFlightRef = useRef(false);

  const handleRefresh = useCallback(async () => {
    if (refreshInFlightRef.current) {
      return;
    }

    refreshInFlightRef.current = true;
    setIsRefreshing(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/dashboard", {
        method: "GET",
        cache: "no-store",
      });

      const payload = (await response.json().catch(() => null)) as
        | { ok: true; data: AdminDashboardData }
        | { ok: false; error?: { message?: string } | string }
        | null;

      if (!response.ok || !payload || !payload.ok) {
        const message =
          payload && !payload.ok
            ? typeof payload.error === "string"
              ? payload.error
              : payload.error?.message || "Failed to refresh dashboard data."
            : "Failed to refresh dashboard data.";
        setError(message);
        toast({
          title: "Refresh failed",
          description: message,
          variant: "error",
        });
        return;
      }

      setData(payload.data);
      toast({
        title: "Dashboard updated",
        description: "Showing latest records from the database.",
        variant: "success",
      });
    } catch {
      const message =
        "Unable to reach the server. Check your connection and try again.";
      setError(message);
      toast({
        title: "Connection error",
        description: message,
        variant: "error",
      });
    } finally {
      refreshInFlightRef.current = false;
      setIsRefreshing(false);
    }
  }, [toast]);

  const totalPages = data
    ? data.counts.pages.published + data.counts.pages.draft
    : 0;

  return (
    <div className="flex w-full flex-col gap-6">
      {/* 1. Dashboard Header */}
      <AdminPageHeader
        title={`Welcome, ${displayRole}`}
        description="Manage website content, publishing status, enquiries, and recent updates."
        actions={
          data ? (
            <span
              className="inline-flex items-center gap-1.5 text-xs text-text-secondary tabular-nums"
              aria-live="polite"
            >
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Updated {formatDashboardDateTime(data.generatedAt)}</span>
            </span>
          ) : undefined
        }
      />

      {error && !data ? (
        <ErrorState
          title="Could not load dashboard"
          message={error}
          onRetry={() => {
            void handleRefresh();
          }}
          retrying={isRefreshing}
        />
      ) : null}

      {data ? (
        <>
          {error ? (
            <ErrorState
              title="Latest refresh failed"
              message={`${error} Showing the last successfully loaded data below.`}
              onRetry={() => {
                void handleRefresh();
              }}
              retrying={isRefreshing}
            />
          ) : null}

          {/* 2. KPI Overview Cards */}
          <section aria-label="Content overview">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <DashboardKpiCard
                label="Projects"
                value={data.counts.projects.total}
                icon={<FolderKanban className="h-5 w-5" />}
                href="/admin/projects"
                progress={{
                  published: data.counts.projects.published,
                  draft: data.counts.projects.draft,
                  total: data.counts.projects.total,
                }}
              />

              <DashboardKpiCard
                label="Blog Posts"
                value={data.counts.blogs.total}
                icon={<FileText className="h-5 w-5" />}
                href="/admin/blogs"
                progress={{
                  published: data.counts.blogs.published,
                  draft: data.counts.blogs.draft,
                  total: data.counts.blogs.total,
                }}
              />

              <DashboardKpiCard
                label="Website Pages"
                value={totalPages}
                icon={<LayoutTemplate className="h-5 w-5" />}
                href="/admin/homepage"
                progress={{
                  published: data.counts.pages.published,
                  draft: data.counts.pages.draft,
                  total: totalPages,
                }}
              />

              <DashboardKpiCard
                label="Media Assets"
                value={data.counts.mediaAssets}
                icon={<ImageIcon className="h-5 w-5" />}
                href="/admin/media"
                description="Images in media library"
              />
            </div>
          </section>

          {/* 3. Content Publishing Overview & Needs Attention */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <ContentPublishingOverview counts={data.counts} />
            </div>
            <div className="min-w-0 lg:col-span-5">
              <NeedsAttentionPanel counts={data.counts} />
            </div>
          </div>

          {/* 4. Quick Actions */}
          <DashboardQuickActions />

          {/* 5. Recently Updated Content & Recent Audit Activity */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <RecentContentCard items={data.recentUpdates} />
            </div>
            <div className="min-w-0 lg:col-span-5">
              <RecentActivityTimeline items={data.recentActivity} />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
