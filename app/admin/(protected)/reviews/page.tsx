import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
  TableSkeleton,
} from "@/components/admin";
import { AdminReviewsView } from "@/components/admin/reviews/admin-reviews-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { listReviews } from "@/services/admin-reviews.service";

export const metadata: Metadata = {
  title: "Reviews",
  robots: {
    index: false,
    follow: false,
  },
};

function ReviewsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Reviews" },
        ]}
        title="Reviews"
        description="Loading customer reviews..."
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

async function ReviewsLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let initialData: Awaited<ReturnType<typeof listReviews>> | null = null;
  let errorMessage: string | null = null;

  try {
    initialData = await listReviews(supabase, {
      page: 1,
      pageSize: 15,
      sortBy: "display_order",
      sortOrder: "asc",
    });
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load reviews from the database.";
  }

  if (errorMessage || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Reviews" },
          ]}
          title="Reviews"
          description="Manage curated customer testimonials."
        />
        <ErrorState
          title="Could not load reviews"
          message={errorMessage ?? "Unable to load reviews from the database."}
        />
      </div>
    );
  }

  return <AdminReviewsView initialData={initialData} />;
}

export default function AdminReviewsPage() {
  return (
    <Suspense fallback={<ReviewsSkeleton />}>
      <ReviewsLoader />
    </Suspense>
  );
}
