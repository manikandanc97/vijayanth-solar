import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminProjectForm } from "@/components/admin/projects/admin-project-form";
import { ApiError } from "@/lib/api";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validations/api";
import { getProjectEditorData } from "@/services/admin-projects.service";

export const metadata: Metadata = {
  title: "Edit Project",
  robots: {
    index: false,
    follow: false,
  },
};

function EditProjectSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Projects", href: "/admin/projects" },
          { label: "Edit Project" },
        ]}
        title="Edit Project"
        description="Loading project details..."
      />
      <LoadingSkeleton className="h-64" />
      <LoadingSkeleton className="h-64" />
    </div>
  );
}

async function EditProjectLoader({ id }: { id: string }) {
  await requireAdminPage();

  const parsedId = uuidSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const supabase = await createClient();

  let data: Awaited<ReturnType<typeof getProjectEditorData>> | null = null;
  let errorMessage: string | null = null;
  let isNotFound = false;

  try {
    data = await getProjectEditorData(supabase, parsedId.data);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      isNotFound = true;
    } else {
      errorMessage =
        error instanceof Error && error.message
          ? error.message
          : "Unable to load project details from the database.";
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
            { label: "Projects", href: "/admin/projects" },
            { label: "Edit Project" },
          ]}
          title="Edit Project"
        />
        <ErrorState
          title="Could not load project"
          message={
            errorMessage ?? "Unable to load project details from the database."
          }
        />
      </div>
    );
  }

  return (
    <AdminProjectForm
      mode="edit"
      initialProject={data.project}
      initialImages={data.images}
      businesses={data.businesses}
      mediaAssets={data.mediaAssets}
      defaultDisplayOrder={data.project.display_order}
    />
  );
}

export default async function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<EditProjectSkeleton />}>
      <EditProjectLoader id={id} />
    </Suspense>
  );
}
