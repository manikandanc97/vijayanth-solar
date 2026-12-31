import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminContactView } from "@/components/admin/pages/admin-contact-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import {
  getPageEditorDataBySlug,
  getSiteSettingsReference,
} from "@/services/admin-pages.service";

export const metadata: Metadata = {
  title: "Contact Page Content",
  robots: {
    index: false,
    follow: false,
  },
};

function ContactEditorSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Contact Page" },
        ]}
        title="Contact Page Content"
        description="Loading Contact page sections from the database..."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <LoadingSkeleton className="h-96 lg:col-span-3" />
        <LoadingSkeleton className="h-96 lg:col-span-9" />
      </div>
    </div>
  );
}

async function ContactEditorLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let initialData: Awaited<ReturnType<typeof getPageEditorDataBySlug>> | null =
    null;
  let siteSettings: Awaited<
    ReturnType<typeof getSiteSettingsReference>
  > | null = null;
  let initialError: string | null = null;

  try {
    [initialData, siteSettings] = await Promise.all([
      getPageEditorDataBySlug(supabase, "contact"),
      getSiteSettingsReference(supabase),
    ]);
  } catch (error) {
    initialError =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load Contact page content from the database.";
  }

  if (initialError || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Contact Page" },
          ]}
          title="Contact Page Content"
          description="Manage contact hero, enquiry form labels, categories, location copy, FAQ intro, and SEO."
        />
        <ErrorState
          title="Could not load Contact page"
          message={
            initialError ??
            "Unable to load Contact page content from the database."
          }
        />
      </div>
    );
  }

  return (
    <AdminContactView initialData={initialData} siteSettings={siteSettings} />
  );
}

export default function AdminContactPage() {
  return (
    <Suspense fallback={<ContactEditorSkeleton />}>
      <ContactEditorLoader />
    </Suspense>
  );
}
