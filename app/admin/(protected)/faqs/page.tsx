import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
  TableSkeleton,
} from "@/components/admin";
import { AdminFaqsView } from "@/components/admin/faqs/admin-faqs-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { listFaqs } from "@/services/admin-faqs/queries";

export const metadata: Metadata = {
  title: "FAQs",
  robots: {
    index: false,
    follow: false,
  },
};

function FaqsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "FAQs" },
        ]}
        title="FAQs"
        description="Loading frequently asked questions..."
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

async function FaqsLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let initialData: Awaited<ReturnType<typeof listFaqs>> | null = null;
  let errorMessage: string | null = null;

  try {
    initialData = await listFaqs(supabase, {
      page: 1,
      pageSize: 10,
      scope: "home",
      sortBy: "display_order",
      sortOrder: "asc",
    });
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load FAQs from the database.";
  }

  if (errorMessage || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "FAQs" },
          ]}
          title="FAQs"
          description="Manage centralized frequently asked questions."
        />
        <ErrorState
          title="Could not load FAQs"
          message={errorMessage ?? "Unable to load FAQs from the database."}
        />
      </div>
    );
  }

  return <AdminFaqsView initialData={initialData} />;
}

export default function AdminFaqsPage() {
  return (
    <Suspense fallback={<FaqsSkeleton />}>
      <FaqsLoader />
    </Suspense>
  );
}
