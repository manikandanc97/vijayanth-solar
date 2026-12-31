import { AdminEnquiriesView } from "@/components/admin/enquiries/admin-enquiries-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { listAdminEnquiries } from "@/services/admin-enquiries.service";

export default async function AdminEnquiriesPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const initialData = await listAdminEnquiries(supabase, {
    page: 1,
    pageSize: 20,
    status: "all",
    category: "all",
    sortBy: "created_at",
    sortOrder: "desc",
  });

  return <AdminEnquiriesView initialData={initialData} />;
}
