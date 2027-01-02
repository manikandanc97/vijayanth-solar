import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
  TableSkeleton,
} from "@/components/admin";
import { AdminBlogsListView } from "@/components/admin/blogs/admin-blogs-list-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { listBlogs } from "@/services/admin-blogs/articles";

export const metadata: Metadata = {
  title: "Blogs & Insights",
  robots: {
    index: false,
    follow: false,
  },
};

function BlogsListSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Blogs & Insights" },
        ]}
        title="Blogs & Insights"
        description="Loading editorial articles..."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <LoadingSkeleton className="h-28" />
        <LoadingSkeleton className="h-28" />
        <LoadingSkeleton className="h-28" />
        <LoadingSkeleton className="h-28" />
      </div>
      <TableSkeleton rows={5} />
    </div>
  );
}

async function BlogsListLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let initialData: Awaited<ReturnType<typeof listBlogs>> | null = null;
  let errorMessage: string | null = null;

  try {
    initialData = await listBlogs(supabase, {
      page: 1,
      pageSize: 10,
      sortBy: "updated_at",
      sortOrder: "desc",
    });
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load blog articles from the database.";
  }

  if (errorMessage || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Blogs & Insights" },
          ]}
          title="Blogs & Insights"
          description="Manage editorial articles and categories."
        />
        <ErrorState
          title="Could not load blogs"
          message={
            errorMessage ?? "Unable to load blog articles from the database."
          }
        />
      </div>
    );
  }

  return <AdminBlogsListView initialData={initialData} />;
}

export default function AdminBlogsPage() {
  return (
    <Suspense fallback={<BlogsListSkeleton />}>
      <BlogsListLoader />
    </Suspense>
  );
}
