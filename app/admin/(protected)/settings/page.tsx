import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminSettingsView } from "@/components/admin/settings/admin-settings-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { getAdminSettingsPayload } from "@/services/admin-settings.service";

export const metadata: Metadata = {
  title: "Site Settings",
  robots: {
    index: false,
    follow: false,
  },
};

function SettingsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Site Settings" },
        ]}
        title="Global Site Settings"
        description="Loading settings from the database..."
      />
      <LoadingSkeleton className="h-12 w-full max-w-2xl" />
      <LoadingSkeleton className="h-96 w-full" />
    </div>
  );
}

async function SettingsLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let initialData: Awaited<ReturnType<typeof getAdminSettingsPayload>> | null =
    null;
  let initialError: string | null = null;

  try {
    initialData = await getAdminSettingsPayload(supabase);
  } catch (error) {
    initialError =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load global site settings from the database.";
  }

  if (initialError || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Site Settings" },
          ]}
          title="Global Site Settings"
          description="Manage company identity, brand assets, contact details, social links, navigation labels, and default SEO metadata."
        />
        <ErrorState
          title="Could not load settings"
          message={
            initialError ??
            "Unable to load global site settings from the database."
          }
        />
      </div>
    );
  }

  return <AdminSettingsView initialData={initialData} />;
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsLoader />
    </Suspense>
  );
}
