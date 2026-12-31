import type { TypedSupabaseClient } from "@/lib/api/auth";
import { mapSupabaseError } from "@/lib/api/errors";
import type { Database } from "@/types/database";

export interface AdminDashboardCounts {
  projects: {
    total: number;
    published: number;
    draft: number;
  };
  blogs: {
    total: number;
    published: number;
    draft: number;
  };
  pages: {
    published: number;
    draft: number;
  };
  mediaAssets: number;
  newEnquiries: number;
}

export interface RecentContentUpdate {
  entity: "project" | "blog" | "page";
  id: string;
  title: string;
  slug: string;
  status: Database["public"]["Enums"]["content_status"];
  updatedAt: string;
}

export interface RecentAuditActivity {
  id: string;
  action: string;
  tableName: string;
  recordId: string | null;
  actorId: string | null;
  createdAt: string;
}

export interface AdminDashboardData {
  counts: AdminDashboardCounts;
  recentUpdates: RecentContentUpdate[];
  recentActivity: RecentAuditActivity[];
  generatedAt: string;
}

const RECENT_ITEMS_LIMIT = 5;
const RECENT_UPDATES_TOTAL_LIMIT = 10;
const RECENT_ACTIVITY_LIMIT = 10;

function ensureCount(
  result: { count: number | null; error: unknown },
  label: string,
): number {
  if (result.error) {
    throw mapSupabaseError(result.error, `Failed to load ${label} count.`);
  }
  return result.count ?? 0;
}

/**
 * Loads live dashboard statistics, recent content updates, and recent audit
 * activity using the caller's request-scoped authenticated Supabase client.
 *
 * Server-only: never import from Client Components.
 */
export async function getAdminDashboardData(
  supabase: TypedSupabaseClient,
): Promise<AdminDashboardData> {
  const [
    projectsTotal,
    projectsPublished,
    projectsDraft,
    blogsTotal,
    blogsPublished,
    blogsDraft,
    pagesPublished,
    pagesDraft,
    mediaAssets,
    newEnquiries,
    recentProjectsRes,
    recentBlogsRes,
    recentPagesRes,
    recentActivityRes,
  ] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase.from("blogs").select("id", { count: "exact", head: true }),
    supabase
      .from("blogs")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("blogs")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("pages")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("pages")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase.from("media_assets").select("id", { count: "exact", head: true }),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("enquiry_status", "new"),
    supabase
      .from("projects")
      .select("id, title, slug, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(RECENT_ITEMS_LIMIT),
    supabase
      .from("blogs")
      .select("id, title, slug, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(RECENT_ITEMS_LIMIT),
    supabase
      .from("pages")
      .select("id, title, slug, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(RECENT_ITEMS_LIMIT),
    supabase
      .from("audit_logs")
      .select("id, action, table_name, record_id, actor_id, created_at")
      .order("created_at", { ascending: false })
      .limit(RECENT_ACTIVITY_LIMIT),
  ]);

  if (recentProjectsRes.error) {
    throw mapSupabaseError(
      recentProjectsRes.error,
      "Failed to load recent project updates.",
    );
  }
  if (recentBlogsRes.error) {
    throw mapSupabaseError(
      recentBlogsRes.error,
      "Failed to load recent blog updates.",
    );
  }
  if (recentPagesRes.error) {
    throw mapSupabaseError(
      recentPagesRes.error,
      "Failed to load recent page updates.",
    );
  }
  if (recentActivityRes.error) {
    throw mapSupabaseError(
      recentActivityRes.error,
      "Failed to load recent audit activity.",
    );
  }

  const recentUpdates: RecentContentUpdate[] = [
    ...(recentProjectsRes.data ?? []).map((row) => ({
      entity: "project" as const,
      id: row.id,
      title: row.title,
      slug: row.slug,
      status: row.status,
      updatedAt: row.updated_at,
    })),
    ...(recentBlogsRes.data ?? []).map((row) => ({
      entity: "blog" as const,
      id: row.id,
      title: row.title,
      slug: row.slug,
      status: row.status,
      updatedAt: row.updated_at,
    })),
    ...(recentPagesRes.data ?? []).map((row) => ({
      entity: "page" as const,
      id: row.id,
      title: row.title,
      slug: row.slug,
      status: row.status,
      updatedAt: row.updated_at,
    })),
  ]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, RECENT_UPDATES_TOTAL_LIMIT);

  const recentActivity: RecentAuditActivity[] = (
    recentActivityRes.data ?? []
  ).map((row) => ({
    id: row.id,
    action: row.action,
    tableName: row.table_name,
    recordId: row.record_id,
    actorId: row.actor_id,
    createdAt: row.created_at,
  }));

  return {
    counts: {
      projects: {
        total: ensureCount(projectsTotal, "projects"),
        published: ensureCount(projectsPublished, "published projects"),
        draft: ensureCount(projectsDraft, "draft projects"),
      },
      blogs: {
        total: ensureCount(blogsTotal, "blogs"),
        published: ensureCount(blogsPublished, "published blogs"),
        draft: ensureCount(blogsDraft, "draft blogs"),
      },
      pages: {
        published: ensureCount(pagesPublished, "published pages"),
        draft: ensureCount(pagesDraft, "draft pages"),
      },
      mediaAssets: ensureCount(mediaAssets, "media assets"),
      newEnquiries: ensureCount(newEnquiries, "new enquiries"),
    },
    recentUpdates,
    recentActivity,
    generatedAt: new Date().toISOString(),
  };
}
