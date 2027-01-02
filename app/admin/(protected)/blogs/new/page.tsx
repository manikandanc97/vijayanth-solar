import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminBlogForm } from "@/components/admin/blogs/admin-blog-form";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { getBlogNewFormData } from "@/services/admin-blogs/articles";

export const metadata: Metadata = {
  title: "Create Article",
  robots: {
    index: false,
    follow: false,
  },
};

function NewBlogSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Blogs & Insights", href: "/admin/blogs" },
          { label: "New Article" },
        ]}
        title="Create Blog Article"
        description="Loading categories and media library..."
      />
      <LoadingSkeleton className="h-64" />
      <LoadingSkeleton className="h-64" />
    </div>
  );
}

async function NewBlogLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let formData: Awaited<ReturnType<typeof getBlogNewFormData>> | null = null;
  let errorMessage: string | null = null;

  try {
    formData = await getBlogNewFormData(supabase);
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load blog categories and media assets.";
  }

  if (errorMessage || !formData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Blogs & Insights", href: "/admin/blogs" },
            { label: "New Article" },
          ]}
          title="Create Blog Article"
        />
        <ErrorState
          title="Could not initialize editor"
          message={
            errorMessage ?? "Unable to load blog categories and media assets."
          }
        />
      </div>
    );
  }

  return (
    <AdminBlogForm
      mode="create"
      categories={formData.categories}
      mediaAssets={formData.mediaAssets}
    />
  );
}

export default function AdminNewBlogPage() {
  return (
    <Suspense fallback={<NewBlogSkeleton />}>
      <NewBlogLoader />
    </Suspense>
  );
}
