import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminBlogForm } from "@/components/admin/blogs/admin-blog-form";
import { ApiError } from "@/lib/api";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validations/api";
import { getBlogEditorData } from "@/services/admin-blogs/articles";

export const metadata: Metadata = {
  title: "Edit Article",
  robots: {
    index: false,
    follow: false,
  },
};

function EditBlogSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Blogs & Insights", href: "/admin/blogs" },
          { label: "Edit Article" },
        ]}
        title="Edit Blog Article"
        description="Loading article details..."
      />
      <LoadingSkeleton className="h-64" />
      <LoadingSkeleton className="h-64" />
    </div>
  );
}

async function EditBlogLoader({ id }: { id: string }) {
  await requireAdminPage();

  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const supabase = await createClient();

  let data: Awaited<ReturnType<typeof getBlogEditorData>> | null = null;
  let errorMessage: string | null = null;
  let isNotFound = false;

  try {
    data = await getBlogEditorData(supabase, parsedId.data);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      isNotFound = true;
    } else {
      errorMessage =
        error instanceof Error && error.message
          ? error.message
          : "Unable to load article details from the database.";
    }
  }

  if (isNotFound) {
    notFound();
  }

  if (errorMessage || !data) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Blogs & Insights", href: "/admin/blogs" },
            { label: "Edit Article" },
          ]}
          title="Edit Blog Article"
        />
        <ErrorState
          title="Could not load article"
          message={
            errorMessage ?? "Unable to load article details from the database."
          }
        />
      </div>
    );
  }

  return (
    <AdminBlogForm
      mode="edit"
      initialBlog={data.blog}
      initialBlocks={data.blocks}
      categories={data.categories}
      mediaAssets={data.mediaAssets}
    />
  );
}

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<EditBlogSkeleton />}>
      <EditBlogLoader id={id} />
    </Suspense>
  );
}
