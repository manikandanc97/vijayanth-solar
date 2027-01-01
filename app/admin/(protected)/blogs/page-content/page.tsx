import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminBlogsPageView } from "@/components/admin/pages/admin-blogs-page-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { getPageEditorDataBySlug } from "@/services/admin-pages.service";

export const metadata: Metadata = {
  title: "Blogs Page & Hero",
  robots: {
    index: false,
    follow: false,
  },
};

function BlogsPageEditorSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Blogs & Insights", href: "/admin/blogs" },
          { label: "Page & Hero" },
        ]}
        title="Blogs Page & Hero"
        description="Loading /blogs page configuration..."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <LoadingSkeleton className="h-72 lg:col-span-3" />
        <LoadingSkeleton className="h-96 lg:col-span-9" />
      </div>
    </div>
  );
}

async function BlogsPageEditorLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let initialData: Awaited<ReturnType<typeof getPageEditorDataBySlug>> | null =
    null;
  let initialError: string | null = null;

  try {
    initialData = await getPageEditorDataBySlug(supabase, "blogs");
  } catch (error) {
    initialError =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load Blogs page content from the database.";
  }

  if (initialError || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Blogs & Insights", href: "/admin/blogs" },
            { label: "Page & Hero" },
          ]}
          title="Blogs Page & Hero"
          description="Manage the /blogs listing page hero banner image, heading, card labels, and SEO metadata."
        />
        <ErrorState
          title="Could not load Blogs page"
          message={
            initialError ??
            "Unable to load Blogs page content from the database."
          }
        />
      </div>
    );
  }

  return <AdminBlogsPageView initialData={initialData} />;
}

export default function AdminBlogsPageContentRoute() {
  return (
    <Suspense fallback={<BlogsPageEditorSkeleton />}>
      <BlogsPageEditorLoader />
    </Suspense>
  );
}
