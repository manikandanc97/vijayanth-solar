import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminHomepageView } from "@/components/admin/pages/admin-homepage-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { getPageEditorDataBySlug } from "@/services/admin-pages.service";

export const metadata: Metadata = {
  title: "Homepage Content",
  robots: {
    index: false,
    follow: false,
  },
};

function HomepageEditorSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Homepage" },
        ]}
        title="Homepage Content"
        description="Loading homepage sections from the database..."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <LoadingSkeleton className="h-96 lg:col-span-3" />
        <LoadingSkeleton className="h-96 lg:col-span-9" />
      </div>
    </div>
  );
}

async function HomepageEditorLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let initialData: Awaited<ReturnType<typeof getPageEditorDataBySlug>> | null =
    null;
  let initialError: string | null = null;

  try {
    initialData = await getPageEditorDataBySlug(supabase, "home");
  } catch (error) {
    initialError =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load homepage content from the database.";
  }

  if (initialError || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Homepage" },
          ]}
          title="Homepage Content"
          description="Edit homepage copy, images, links, visibility, and SEO metadata."
        />
        <ErrorState
          title="Could not load homepage"
          message={
            initialError ?? "Unable to load homepage content from the database."
          }
        />
      </div>
    );
  }

  return <AdminHomepageView initialData={initialData} />;
}

export default function AdminHomepagePage() {
  return (
    <Suspense fallback={<HomepageEditorSkeleton />}>
      <HomepageEditorLoader />
    </Suspense>
  );
}
