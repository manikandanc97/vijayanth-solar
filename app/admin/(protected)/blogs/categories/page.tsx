import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader, ErrorState, TableSkeleton } from "@/components/admin";
import { AdminBlogCategoriesView } from "@/components/admin/blogs/admin-blog-categories-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { listBlogCategoriesWithCounts } from "@/services/admin-blogs/categories";

export const metadata: Metadata = {
  title: "Blog Categories",
  robots: {
    index: false,
    follow: false,
  },
};

function CategoriesSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Blogs & Insights", href: "/admin/blogs" },
          { label: "Categories" },
        ]}
        title="Blog Categories"
        description="Loading blog categories..."
      />
      <TableSkeleton rows={4} />
    </div>
  );
}

async function CategoriesLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let categories: Awaited<
    ReturnType<typeof listBlogCategoriesWithCounts>
  > | null = null;
  let errorMessage: string | null = null;

  try {
    categories = await listBlogCategoriesWithCounts(supabase);
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load blog categories from the database.";
  }

  if (errorMessage || !categories) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Blogs & Insights", href: "/admin/blogs" },
            { label: "Categories" },
          ]}
          title="Blog Categories"
        />
        <ErrorState
          title="Could not load categories"
          message={
            errorMessage ?? "Unable to load blog categories from the database."
          }
        />
      </div>
    );
  }

  return <AdminBlogCategoriesView initialCategories={categories} />;
}

export default function AdminBlogCategoriesPage() {
  return (
    <Suspense fallback={<CategoriesSkeleton />}>
      <CategoriesLoader />
    </Suspense>
  );
}
