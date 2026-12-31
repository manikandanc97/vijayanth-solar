import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
  TableSkeleton,
} from "@/components/admin";
import { AdminProjectsListView } from "@/components/admin/projects/admin-projects-list-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { listProjects } from "@/services/admin-projects.service";

export const metadata: Metadata = {
  title: "Projects",
  robots: {
    index: false,
    follow: false,
  },
};

function ProjectsListSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Projects" },
        ]}
        title="Projects"
        description="Loading project records..."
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

async function ProjectsListLoader() {
  await requireAdminPage();
  const supabase = await createClient();

  let initialData: Awaited<ReturnType<typeof listProjects>> | null = null;
  let errorMessage: string | null = null;

  try {
    initialData = await listProjects(supabase, {
      page: 1,
      pageSize: 10,
      sortBy: "display_order",
      sortOrder: "asc",
    });
  } catch (error) {
    errorMessage =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load project records from the database.";
  }

  if (errorMessage || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Projects" },
          ]}
          title="Projects"
          description="Manage renewable energy projects and capacities."
        />
        <ErrorState
          title="Could not load projects"
          message={
            errorMessage ?? "Unable to load project records from the database."
          }
        />
      </div>
    );
  }

  return <AdminProjectsListView initialData={initialData} />;
}

export default function AdminProjectsPage() {
  return (
    <Suspense fallback={<ProjectsListSkeleton />}>
      <ProjectsListLoader />
    </Suspense>
  );
}
