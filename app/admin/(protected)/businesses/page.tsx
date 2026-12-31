import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminBusinessesListView } from "@/components/admin/pages/admin-businesses-list-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { listBusinesses } from "@/services/admin-businesses.service";

export const metadata: Metadata = {
  title: "Our Businesses",
  robots: {
    index: false,
    follow: false,
  },
};

function BusinessesListSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Our Businesses" },
        ]}
        title="Our Businesses"
        description="Loading business records..."
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <LoadingSkeleton className="h-64" />
        <LoadingSkeleton className="h-64" />
        <LoadingSkeleton className="h-64" />
      </div>
    </div>
  );
}

async function BusinessesListLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let businesses: Awaited<ReturnType<typeof listBusinesses>> | null = null;
  let initialError: string | null = null;

  try {
    businesses = await listBusinesses(supabase);
  } catch (error) {
    initialError =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load business records from the database.";
  }

  if (initialError || !businesses) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Our Businesses" },
          ]}
          title="Our Businesses"
          description="Manage Solar Plant, Wind Mill, and Power Sales content."
        />
        <ErrorState
          title="Could not load businesses"
          message={
            initialError ?? "Unable to load business records from the database."
          }
        />
      </div>
    );
  }

  return <AdminBusinessesListView businesses={businesses} />;
}

export default function AdminBusinessesPage() {
  return (
    <Suspense fallback={<BusinessesListSkeleton />}>
      <BusinessesListLoader />
    </Suspense>
  );
}
