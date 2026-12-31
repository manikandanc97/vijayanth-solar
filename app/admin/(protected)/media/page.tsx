import { AdminMediaView } from "@/components/admin/media/admin-media-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { listAdminMediaAssets } from "@/services/admin-media.service";

export default async function AdminMediaPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const initialData = await listAdminMediaAssets(supabase, {
    page: 1,
    pageSize: 24,
    mimeType: "all",
    illustrative: "all",
    usage: "all",
    sortBy: "created_at",
    sortOrder: "desc",
  });

  return <AdminMediaView initialData={initialData} />;
}
