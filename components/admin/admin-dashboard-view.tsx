"use client";

import {
  Activity,
  Briefcase,
  FileText,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  LayoutTemplate,
  RefreshCw,
  Settings,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import type {
  AdminDashboardData,
  RecentAuditActivity,
  RecentContentUpdate,
} from "@/services/admin-dashboard.service";
import { AdminDataTable, type AdminDataTableColumn } from "./admin-data-table";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatCard } from "./admin-stat-card";
import { EmptyState } from "./empty-state";
import { ErrorState } from "./error-state";
import { StatusBadge } from "./status-badge";
import { useAdminToast } from "./toast";

export interface AdminDashboardViewProps {
  displayRole: string;
  initialData: AdminDashboardData | null;
  initialError: string | null;
}

const ENTITY_LABELS: Record<RecentContentUpdate["entity"], string> = {
  project: "Project",
  blog: "Blog",
  page: "Page",
};

const QUICK_ACTIONS = [
  {
    id: "homepage",
    label: "Edit Homepage",
    description: "Manage hero, sections, and homepage SEO",
    icon: LayoutTemplate,
    enabled: true,
    href: "/admin/homepage",
  },
  {
    id: "projects",
    label: "Add Project",
    description: "Create, edit, and publish project case studies",
    icon: FolderKanban,
    enabled: true,
    href: "/admin/projects/new",
  },
  {
    id: "blogs",
    label: "Create Blog",
    description: "Write and publish renewable energy insights",
    icon: FileText,
    enabled: true,
    href: "/admin/blogs/new",
  },
  {
    id: "businesses",
    label: "Our Businesses",
    description: "Update Solar Plant, Wind Mill, and Power Sales",
    icon: Briefcase,
    enabled: false,
  },
  {
    id: "enquiries",
    label: "Review Enquiries",
    description: "Respond to incoming contact and quote requests",
    icon: Inbox,
    enabled: true,
    href: "/admin/enquiries",
  },
  {
    id: "media",
    label: "Media Library",
    description: "Upload and organize website imagery",
    icon: ImageIcon,
    enabled: true,
    href: "/admin/media",
  },
  {
    id: "faqs-reviews",
    label: "FAQs & Reviews",
    description: "Maintain common questions and testimonials",
    icon: HelpCircle,
    enabled: false,
  },
  {
    id: "settings",
    label: "Site Settings",
    description: "Update branding, contact details, and SEO",
    icon: Settings,
    enabled: true,
    href: "/admin/settings",
  },
  {
    id: "reviews",
    label: "Customer Reviews",
    description: "Manage published client feedback",
    icon: Star,
    enabled: false,
  },
] as const;

function formatDateTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "Unknown";
  }
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function formatTableName(name: string): string {
  return name.replaceAll("_", " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatActionLabel(action: string): string {
  return action.replaceAll("_", " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

const contentUpdateColumns: readonly AdminDataTableColumn<RecentContentUpdate>[] =
  [
    {
      id: "title",
      header: "Title",
      cell: (row) => (
        <div className="min-w-0">
          <p className="max-w-xs truncate font-medium text-forest">
            {row.title}
          </p>
          <p className="max-w-xs truncate text-xs text-text-secondary">
            /{row.slug}
          </p>
        </div>
      ),
    },
    {
      id: "type",
      header: "Type",
      cell: (row) => (
        <span className="inline-flex rounded-button bg-cream px-2 py-0.5 text-xs font-medium text-forest">
          {ENTITY_LABELS[row.entity]}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "updatedAt",
      header: "Updated",
      align: "right",
      className: "whitespace-nowrap text-xs text-text-secondary tabular-nums",
      cell: (row) => formatDateTime(row.updatedAt),
    },
  ];

const auditActivityColumns: readonly AdminDataTableColumn<RecentAuditActivity>[] =
  [
    {
      id: "action",
      header: "Action",
      cell: (row) => (
        <span className="font-medium text-forest">
          {formatActionLabel(row.action)}
        </span>
      ),
    },
    {
      id: "resource",
      header: "Resource",
      cell: (row) => (
        <span className="text-text-secondary">
          {formatTableName(row.tableName)}
        </span>
      ),
    },
    {
      id: "createdAt",
      header: "Time",
      align: "right",
      className: "whitespace-nowrap text-xs text-text-secondary tabular-nums",
      cell: (row) => formatDateTime(row.createdAt),
    },
  ];

export function AdminDashboardView({
  displayRole,
  initialData,
  initialError,
}: AdminDashboardViewProps) {
  const { toast } = useAdminToast();
  const [data, setData] = useState<AdminDashboardData | null>(initialData);
  const [error, setError] = useState<string | null>(initialError);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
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
      setIsRefreshing(false);
    }
  }, [toast]);

  const totalPages = data
    ? data.counts.pages.published + data.counts.pages.draft
    : 0;

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title={`Welcome, ${displayRole}`}
        description={
          data
            ? `Live overview of website content, enquiries, and activity. Last updated ${formatDateTime(data.generatedAt)}.`
            : "Live overview of website content, enquiries, and activity."
        }
        actions={
          <Button
            type="button"
            variant="coral"
            size="sm"
            loading={isRefreshing}
            leadingIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => {
              void handleRefresh();
            }}
          >
            {isRefreshing ? "Refreshing..." : "Refresh Data"}
          </Button>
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
              message={`${error} Showing the most recently loaded figures below.`}
              onRetry={() => {
                void handleRefresh();
              }}
              retrying={isRefreshing}
            />
          ) : null}

          {/* KPI stat cards */}
          <section aria-label="Content summary">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <AdminStatCard
                label="Projects"
                value={data.counts.projects.total}
                icon={<FolderKanban className="h-5 w-5" />}
                breakdown={[
                  {
                    label: "Published",
                    value: data.counts.projects.published,
                    tone: "success",
                  },
                  {
                    label: "Draft",
                    value: data.counts.projects.draft,
                    tone: "warning",
                  },
                ]}
              />

              <AdminStatCard
                label="Blogs"
                value={data.counts.blogs.total}
                icon={<FileText className="h-5 w-5" />}
                breakdown={[
                  {
                    label: "Published",
                    value: data.counts.blogs.published,
                    tone: "success",
                  },
                  {
                    label: "Draft",
                    value: data.counts.blogs.draft,
                    tone: "warning",
                  },
                ]}
              />

              <AdminStatCard
                label="Website Pages"
                value={totalPages}
                icon={<LayoutTemplate className="h-5 w-5" />}
                breakdown={[
                  {
                    label: "Published",
                    value: data.counts.pages.published,
                    tone: "success",
                  },
                  {
                    label: "Draft",
                    value: data.counts.pages.draft,
                    tone: "warning",
                  },
                ]}
              />

              <AdminStatCard
                label="New Enquiries"
                value={data.counts.newEnquiries}
                icon={<Inbox className="h-5 w-5" />}
                description="Awaiting review"
              />

              <AdminStatCard
                label="Media Assets"
                value={data.counts.mediaAssets}
                icon={<ImageIcon className="h-5 w-5" />}
                description="Stored in library"
              />
            </div>
          </section>

          {/* Recent content updates & audit activity */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section
              aria-labelledby="recent-updates-heading"
              className="flex min-w-0 flex-col gap-3"
            >
              <div>
                <h2
                  id="recent-updates-heading"
                  className="text-feature-title font-display text-forest"
                >
                  Recent Content Updates
                </h2>
                <p className="text-supporting text-text-secondary">
                  Latest modified projects, blog posts, and website pages.
                </p>
              </div>

              <AdminDataTable
                caption="Recent content updates across projects, blogs, and pages"
                columns={contentUpdateColumns}
                data={data.recentUpdates}
                getRowKey={(row) => `${row.entity}-${row.id}`}
                emptyState={
                  <EmptyState
                    compact
                    icon={<FileText className="h-5 w-5" />}
                    title="No content updates yet"
                    description="Projects, blog articles, and website pages will appear here as they are created or edited."
                  />
                }
              />
            </section>

            <section
              aria-labelledby="recent-activity-heading"
              className="flex min-w-0 flex-col gap-3"
            >
              <div>
                <h2
                  id="recent-activity-heading"
                  className="text-feature-title font-display text-forest"
                >
                  Recent Audit Activity
                </h2>
                <p className="text-supporting text-text-secondary">
                  Administrative changes recorded in the audit log.
                </p>
              </div>

              <AdminDataTable
                caption="Recent administrative audit activity"
                columns={auditActivityColumns}
                data={data.recentActivity}
                getRowKey={(row) => row.id}
                emptyState={
                  <EmptyState
                    compact
                    icon={<Activity className="h-5 w-5" />}
                    title="No audit activity recorded"
                    description="Actions performed in the admin panel will be logged here for traceability."
                  />
                }
              />
            </section>
          </div>

          {/* Quick actions (disabled until routes exist) */}
          <section
            aria-labelledby="quick-actions-heading"
            className="flex flex-col gap-3"
          >
            <div>
              <h2
                id="quick-actions-heading"
                className="text-feature-title font-display text-forest"
              >
                Quick Actions
              </h2>
              <p className="text-supporting text-text-secondary">
                Content management modules unlock automatically as each phase is
                enabled.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                if (action.enabled && "href" in action && action.href) {
                  return (
                    <Link
                      key={action.id}
                      href={action.href}
                      className="flex flex-col items-start gap-2 rounded-card border border-subtle bg-surface-white p-4 text-left transition-colors duration-150 hover:border-forest/45 hover:bg-cream/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span
                          aria-hidden="true"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-forest text-cream"
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                        <span className="rounded-full bg-success-surface px-2.5 py-0.5 text-xs font-medium text-success">
                          Active
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-supporting font-semibold text-forest">
                          {action.label}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {action.description}
                        </p>
                      </div>
                    </Link>
                  );
                }

                return (
                  <button
                    key={action.id}
                    type="button"
                    disabled={!action.enabled}
                    aria-disabled={!action.enabled}
                    className="flex flex-col items-start gap-2 rounded-card border border-subtle bg-surface-white p-4 text-left opacity-75 transition-colors duration-150 disabled:cursor-not-allowed"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-button bg-cream text-forest"
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                        Coming Soon
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-supporting font-semibold text-forest">
                        {action.label}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {action.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
