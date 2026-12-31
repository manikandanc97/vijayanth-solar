import {
  ApiError,
  invalidatePublicContent,
  mapSupabaseError,
  PUBLIC_CACHE_TAGS,
  PUBLIC_ROUTE_PATHS,
  recordAuditLog,
  runSafeMutation,
  type AdminApiContext,
  type TypedSupabaseClient,
} from "@/lib/api";
import { pickDefinedFields } from "@/lib/validations/api";
import {
  isApprovedImageMimeType,
  SITE_SETTINGS_ALLOWED_FIELDS,
  type NavigationItemsUpdateInput,
  type SiteSettingsUpdateInput,
  type SocialLinksUpdateInput,
} from "@/lib/validations/settings";
import type { Json, Tables, TablesUpdate } from "@/types/database";

export type SiteSettingsRow = Tables<"site_settings">;
export type SocialLinkRow = Tables<"social_links">;
export type NavigationItemRow = Tables<"navigation_items">;
export type MediaAssetOption = Pick<
  Tables<"media_assets">,
  | "id"
  | "bucket_id"
  | "storage_path"
  | "public_url"
  | "file_name"
  | "alt_text"
  | "mime_type"
  | "width"
  | "height"
  | "is_illustrative"
  | "is_public"
>;

export interface AdminSettingsPayload {
  settings: SiteSettingsRow;
  mediaAssets: MediaAssetOption[];
  socialLinks: SocialLinkRow[];
  navigationItems: NavigationItemRow[];
}

const SITE_SETTINGS_SELECT =
  "id, company_name, brand_subtitle, tagline, description, logo_media_id, logo_dark_media_id, default_og_media_id, phone, email, whatsapp_number, address, working_hours, map_title, map_description, map_status_label, map_directions_url, map_latitude, map_longitude, default_seo_title, default_seo_description, is_verified, created_at, updated_at";

const MEDIA_ASSET_SELECT =
  "id, bucket_id, storage_path, public_url, file_name, alt_text, mime_type, width, height, is_illustrative, is_public";

const SOCIAL_LINK_SELECT =
  "id, platform, label, href, is_verified, is_visible, display_order, created_at, updated_at";

const NAVIGATION_ITEM_SELECT =
  "id, location, parent_id, label, href, description, icon_name, is_external, is_pending_route, is_visible, display_order, created_at, updated_at";

export async function getSiteSettingsData(
  supabase: TypedSupabaseClient,
): Promise<{
  settings: SiteSettingsRow;
  mediaAssets: MediaAssetOption[];
}> {
  const [settingsResult, mediaResult] = await Promise.all([
    supabase
      .from("site_settings")
      .select(SITE_SETTINGS_SELECT)
      .eq("id", 1)
      .single(),
    supabase
      .from("media_assets")
      .select(MEDIA_ASSET_SELECT)
      .eq("is_public", true)
      .in("mime_type", ["image/jpeg", "image/png", "image/webp", "image/avif"])
      .order("file_name", { ascending: true }),
  ]);

  if (settingsResult.error) {
    throw mapSupabaseError(
      settingsResult.error,
      "Failed to load site settings.",
    );
  }
  if (mediaResult.error) {
    throw mapSupabaseError(
      mediaResult.error,
      "Failed to load approved media assets.",
    );
  }

  return {
    settings: settingsResult.data,
    mediaAssets: mediaResult.data ?? [],
  };
}

export async function getSocialLinks(
  supabase: TypedSupabaseClient,
): Promise<SocialLinkRow[]> {
  const { data, error } = await supabase
    .from("social_links")
    .select(SOCIAL_LINK_SELECT)
    .order("display_order", { ascending: true })
    .order("platform", { ascending: true });

  if (error) {
    throw mapSupabaseError(error, "Failed to load social links.");
  }

  return data ?? [];
}

export async function getNavigationItems(
  supabase: TypedSupabaseClient,
): Promise<NavigationItemRow[]> {
  const { data, error } = await supabase
    .from("navigation_items")
    .select(NAVIGATION_ITEM_SELECT)
    .order("location", { ascending: true })
    .order("display_order", { ascending: true })
    .order("label", { ascending: true });

  if (error) {
    throw mapSupabaseError(error, "Failed to load navigation items.");
  }

  return data ?? [];
}

export async function getAdminSettingsPayload(
  supabase: TypedSupabaseClient,
): Promise<AdminSettingsPayload> {
  const [settingsData, socialLinks, navigationItems] = await Promise.all([
    getSiteSettingsData(supabase),
    getSocialLinks(supabase),
    getNavigationItems(supabase),
  ]);

  return {
    settings: settingsData.settings,
    mediaAssets: settingsData.mediaAssets,
    socialLinks,
    navigationItems,
  };
}

async function assertApprovedMediaIds(
  supabase: TypedSupabaseClient,
  mediaIds: readonly string[],
): Promise<void> {
  const uniqueIds = Array.from(new Set(mediaIds));
  if (uniqueIds.length === 0) return;

  const { data, error } = await supabase
    .from("media_assets")
    .select("id, is_public, mime_type, bucket_id")
    .in("id", uniqueIds);

  if (error) {
    throw mapSupabaseError(error, "Failed to validate selected media assets.");
  }

  const byId = new Map((data ?? []).map((item) => [item.id, item]));

  for (const id of uniqueIds) {
    const asset = byId.get(id);
    if (!asset) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "One or more selected media assets do not exist.",
      });
    }
    if (
      !asset.is_public ||
      asset.bucket_id !== "public-media" ||
      !isApprovedImageMimeType(asset.mime_type)
    ) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message:
          "Selected media assets must be public raster images (JPEG, PNG, WebP, or AVIF).",
      });
    }
  }
}

export async function updateSiteSettings(
  ctx: AdminApiContext,
  input: SiteSettingsUpdateInput,
): Promise<SiteSettingsRow> {
  const patch = pickDefinedFields(
    input,
    SITE_SETTINGS_ALLOWED_FIELDS,
  ) as TablesUpdate<"site_settings">;

  if (Object.keys(patch).length === 0) {
    throw new ApiError({
      status: 400,
      code: "BAD_REQUEST",
      message: "No valid settings fields were provided to update.",
    });
  }

  const mediaIdsToValidate: string[] = [];
  if (typeof patch.logo_media_id === "string") {
    mediaIdsToValidate.push(patch.logo_media_id);
  }
  if (typeof patch.logo_dark_media_id === "string") {
    mediaIdsToValidate.push(patch.logo_dark_media_id);
  }
  if (typeof patch.default_og_media_id === "string") {
    mediaIdsToValidate.push(patch.default_og_media_id);
  }

  await assertApprovedMediaIds(ctx.supabase, mediaIdsToValidate);

  const { data: existing, error: fetchError } = await ctx.supabase
    .from("site_settings")
    .select(SITE_SETTINGS_SELECT)
    .eq("id", 1)
    .single();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Failed to load current site settings.");
  }

  return runSafeMutation({
    ctx,
    action: "update",
    tableName: "site_settings",
    recordId: "1",
    oldData: existing as unknown as Json,
    getNewData: (result) => result as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.settings],
    revalidatePaths: [
      PUBLIC_ROUTE_PATHS.home,
      PUBLIC_ROUTE_PATHS.about,
      PUBLIC_ROUTE_PATHS.contact,
    ],
    errorMessage: "Failed to save site settings.",
    execute: async () =>
      ctx.supabase
        .from("site_settings")
        .update(patch)
        .eq("id", 1)
        .select(SITE_SETTINGS_SELECT)
        .single(),
  });
}

function hasDuplicateIds(items: readonly { id: string }[]): boolean {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) return true;
    seen.add(item.id);
  }
  return false;
}

export async function updateSocialLinks(
  ctx: AdminApiContext,
  input: SocialLinksUpdateInput,
): Promise<SocialLinkRow[]> {
  if (hasDuplicateIds(input.items)) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Duplicate social link IDs are not allowed.",
    });
  }

  const existing = await getSocialLinks(ctx.supabase);
  const existingById = new Map(existing.map((row) => [row.id, row]));

  for (const item of input.items) {
    if (!existingById.has(item.id)) {
      throw new ApiError({
        status: 404,
        code: "NOT_FOUND",
        message: "One or more social link records were not found.",
      });
    }
  }

  const changedItems = input.items.filter((item) => {
    const prev = existingById.get(item.id)!;
    return (
      prev.label !== item.label ||
      prev.href !== item.href ||
      prev.is_verified !== item.is_verified ||
      prev.is_visible !== item.is_visible ||
      prev.display_order !== item.display_order
    );
  });

  if (changedItems.length === 0) {
    return existing;
  }

  const appliedSnapshots: SocialLinkRow[] = [];

  try {
    for (const item of changedItems) {
      const prev = existingById.get(item.id)!;
      const { data, error } = await ctx.supabase
        .from("social_links")
        .update({
          label: item.label,
          href: item.href,
          is_verified: item.is_verified,
          is_visible: item.is_visible,
          display_order: item.display_order,
        })
        .eq("id", item.id)
        .select(SOCIAL_LINK_SELECT)
        .single();

      if (error || !data) {
        throw mapSupabaseError(
          error ?? { code: "PGRST116" },
          "Failed to update social links.",
        );
      }

      appliedSnapshots.push(prev);
    }
  } catch (err) {
    // Roll back already-applied rows to avoid misleading partial updates
    for (const snapshot of appliedSnapshots.reverse()) {
      await ctx.supabase
        .from("social_links")
        .update({
          label: snapshot.label,
          href: snapshot.href,
          is_verified: snapshot.is_verified,
          is_visible: snapshot.is_visible,
          display_order: snapshot.display_order,
        })
        .eq("id", snapshot.id);
    }
    throw err;
  }

  const updated = await getSocialLinks(ctx.supabase);

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "update",
    tableName: "social_links",
    recordId: null,
    oldData: appliedSnapshots as unknown as Json,
    newData: changedItems as unknown as Json,
  });

  invalidatePublicContent({
    tags: [PUBLIC_CACHE_TAGS.socialLinks],
    paths: [PUBLIC_ROUTE_PATHS.home, PUBLIC_ROUTE_PATHS.contact],
  });

  return updated;
}

export async function updateNavigationItems(
  ctx: AdminApiContext,
  input: NavigationItemsUpdateInput,
): Promise<NavigationItemRow[]> {
  if (hasDuplicateIds(input.items)) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Duplicate navigation item IDs are not allowed.",
    });
  }

  const existing = await getNavigationItems(ctx.supabase);
  const existingById = new Map(existing.map((row) => [row.id, row]));

  for (const item of input.items) {
    if (!existingById.has(item.id)) {
      throw new ApiError({
        status: 404,
        code: "NOT_FOUND",
        message: "One or more navigation items were not found.",
      });
    }
  }

  const changedItems = input.items.filter((item) => {
    const prev = existingById.get(item.id)!;
    const nextDescription =
      item.description === undefined ? prev.description : item.description;
    return (
      prev.label !== item.label ||
      prev.href !== item.href ||
      prev.description !== nextDescription ||
      prev.is_external !== item.is_external ||
      prev.is_pending_route !== item.is_pending_route ||
      prev.is_visible !== item.is_visible ||
      prev.display_order !== item.display_order
    );
  });

  if (changedItems.length === 0) {
    return existing;
  }

  const appliedSnapshots: NavigationItemRow[] = [];

  try {
    for (const item of changedItems) {
      const prev = existingById.get(item.id)!;
      const nextDescription =
        item.description === undefined ? prev.description : item.description;

      // Preserve location, parent_id, and icon_name hierarchy relationships
      const { data, error } = await ctx.supabase
        .from("navigation_items")
        .update({
          label: item.label,
          href: item.href,
          description: nextDescription,
          is_external: item.is_external,
          is_pending_route: item.is_pending_route,
          is_visible: item.is_visible,
          display_order: item.display_order,
        })
        .eq("id", item.id)
        .select(NAVIGATION_ITEM_SELECT)
        .single();

      if (error || !data) {
        throw mapSupabaseError(
          error ?? { code: "PGRST116" },
          "Failed to update navigation items.",
        );
      }

      appliedSnapshots.push(prev);
    }
  } catch (err) {
    for (const snapshot of appliedSnapshots.reverse()) {
      await ctx.supabase
        .from("navigation_items")
        .update({
          label: snapshot.label,
          href: snapshot.href,
          description: snapshot.description,
          is_external: snapshot.is_external,
          is_pending_route: snapshot.is_pending_route,
          is_visible: snapshot.is_visible,
          display_order: snapshot.display_order,
        })
        .eq("id", snapshot.id);
    }
    throw err;
  }

  const updated = await getNavigationItems(ctx.supabase);

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "update",
    tableName: "navigation_items",
    recordId: null,
    oldData: appliedSnapshots as unknown as Json,
    newData: changedItems as unknown as Json,
  });

  invalidatePublicContent({
    tags: [PUBLIC_CACHE_TAGS.navigation],
    paths: [
      PUBLIC_ROUTE_PATHS.home,
      PUBLIC_ROUTE_PATHS.about,
      PUBLIC_ROUTE_PATHS.contact,
      PUBLIC_ROUTE_PATHS.blogs,
      PUBLIC_ROUTE_PATHS.solarPlant,
      PUBLIC_ROUTE_PATHS.windMill,
      PUBLIC_ROUTE_PATHS.powerSales,
    ],
  });

  return updated;
}
