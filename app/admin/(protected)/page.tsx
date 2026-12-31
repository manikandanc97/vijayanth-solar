import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/admin";
import { AdminDashboardView } from "@/components/admin/admin-dashboard-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import {
  getAdminDashboardData,
  type AdminDashboardData,
} from "@/services/admin-dashboard.service";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

async function DashboardDataLoader() {
  const session = await requireAdminPage();
  const supabase = await createClient();

  let initialData: AdminDashboardData | null = null;
  let initialError: string | null = null;

  try {
    initialData = await getAdminDashboardData(supabase);
  } catch (error) {
    initialError =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load dashboard statistics from the database.";
  }

  return (
    <AdminDashboardView
      displayRole={session.displayRole}
      initialData={initialData}
      initialError={initialError}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardDataLoader />
    </Suspense>
  );
}
