import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminProjectForm } from "@/components/admin/projects/admin-project-form";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { getProjectNewFormData } from "@/services/admin-projects/queries";

export const metadata: Metadata = {
  title: "Add Project",
  robots: {
    index: false,
    follow: false,
  },
};

function NewProjectSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Projects", href: "/admin/projects" },
          { label: "New Project" },
        ]}
        title="Add Project"
        description="Loading form options..."
      />
      <LoadingSkeleton className="h-64" />
      <LoadingSkeleton className="h-64" />
    </div>
  );
}

async function NewProjectLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let formData: Awaited<ReturnType<typeof getProjectNewFormData>> | null = null;
  let errorMessage: string | null = null;

  try {
    formData = await getProjectNewFormData(supabase);
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load business categories and media assets.";
  }

  if (errorMessage || !formData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Projects", href: "/admin/projects" },
            { label: "New Project" },
          ]}
          title="Add Project"
        />
        <ErrorState
          title="Could not initialize form"
          message={
            errorMessage ??
            "Unable to load business categories and media assets."
          }
        />
      </div>
    );
  }

  return (
    <AdminProjectForm
      mode="create"
      businesses={formData.businesses}
      mediaAssets={formData.mediaAssets}
      defaultDisplayOrder={formData.nextDisplayOrder}
    />
  );
}

export default function AdminNewProjectPage() {
  return (
    <Suspense fallback={<NewProjectSkeleton />}>
      <NewProjectLoader />
    </Suspense>
  );
}
