import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  AdminPageHeader,
  ErrorState,
  LoadingSkeleton,
} from "@/components/admin";
import { AdminBusinessDetailView } from "@/components/admin/pages/admin-business-detail-view";
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { businessSlugSchema } from "@/lib/validations/businesses";
import { getBusinessEditorDataBySlug } from "@/services/admin-businesses.service";

export const metadata: Metadata = {
  title: "Edit Business",
  robots: {
    index: false,
    follow: false,
  },
};

function BusinessDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Our Businesses", href: "/admin/businesses" },
          { label: "Loading..." },
        ]}
        title="Business Content"
        description="Loading business page and structured features..."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <LoadingSkeleton className="h-96 lg:col-span-3" />
        <LoadingSkeleton className="h-96 lg:col-span-9" />
      </div>
    </div>
  );
}

async function BusinessDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireAdminPage();
  const rawParams = await params;
  const parsed = businessSlugSchema.safeParse(rawParams.slug);
  if (!parsed.success) {
    notFound();
  }

  const supabase = await createClient();
  let initialData: Awaited<
    ReturnType<typeof getBusinessEditorDataBySlug>
  > | null = null;
  let initialError: string | null = null;

  try {
    initialData = await getBusinessEditorDataBySlug(supabase, parsed.data);
  } catch (error) {
    initialError =
      error instanceof Error && error.message
        ? error.message
        : "Unable to load business content from the database.";
  }

  if (initialError || !initialData) {
    return (
      <div className="flex flex-col gap-6">
        <AdminPageHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/admin" },
            { label: "Our Businesses", href: "/admin/businesses" },
            { label: parsed.data },
          ]}
          title="Business Content"
          description="Edit structured content, features, media, and SEO."
        />
        <ErrorState
          title="Could not load business"
          message={
            initialError ?? "Unable to load business content from the database."
          }
        />
      </div>
    );
  }

  return <AdminBusinessDetailView initialData={initialData} />;
}

export default function AdminBusinessDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<BusinessDetailSkeleton />}>
      <BusinessDetailLoader params={params} />
    </Suspense>
  );
}
