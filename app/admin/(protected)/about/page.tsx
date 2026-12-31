import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminAboutView } from "@/components/admin/pages/admin-about-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { getPageEditorDataBySlug } from "@/services/admin-pages.service";

export const metadata: Metadata = {
  title: "About Us Content",
  robots: {
    index: false,
    follow: false,
  },
};

function AboutEditorSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "About Us" },
        ]}
        title="About Us Content"
        description="Loading About Us sections from the database..."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <LoadingSkeleton className="h-96 lg:col-span-3" />
        <LoadingSkeleton className="h-96 lg:col-span-9" />
      </div>
    </div>
  );
}

async function AboutEditorLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let initialData: Awaited<ReturnType<typeof getPageEditorDataBySlug>> | null =
    null;
  let initialError: string | null = null;

  try {
    initialData = await getPageEditorDataBySlug(supabase, "about");
  } catch (error) {
    initialError =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load About Us content from the database.";
  }

  if (initialError || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "About Us" },
          ]}
          title="About Us Content"
          description="Manage company story, vision, mission, portfolio, values, approach, and sustainability."
        />
        <ErrorState
          title="Could not load About Us"
          message={
            initialError ?? "Unable to load About Us content from the database."
          }
        />
      </div>
    );
  }

  return <AdminAboutView initialData={initialData} />;
}

export default function AdminAboutPage() {
  return (
    <Suspense fallback={<AboutEditorSkeleton />}>
      <AboutEditorLoader />
    </Suspense>
  );
}
