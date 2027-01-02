import {
  ApiError,
  buildPaginationMeta,
  getPaginationRange,
  mapSupabaseError,
  PUBLIC_CACHE_TAGS,
  PUBLIC_ROUTE_PATHS,
  resolveSortColumn,
  runSafeMutation,
  sanitizeSearchTerm,
  type AdminApiContext,
  type TypedSupabaseClient,
} from "@/lib/api";
import {
  calculateReadingTimeMinutes,
  countArticleWords,
} from "@/lib/utils/reading-time";
import { pickDefinedFields } from "@/lib/validations/api";
import {
  BLOG_ALLOWED_FIELDS,
  BLOG_SORT_FIELDS,
  type BlogCreateInput,
  type BlogListQuery,
  type BlogUpdateInput,
} from "@/lib/validations/blogs";
import {
  assertApprovedMediaIds,
  listApprovedRasterMedia,
} from "@/services/admin-media-checks";
import type { Json, TablesInsert, TablesUpdate } from "@/types/database";
import { listBlogCategoriesWithCounts } from "./categories";
import {
  assertUniqueBlogSlug,
  assertValidCategory,
  BLOG_SELECT,
  parseStoredBlocks,
  type BlogCounts,
  type BlogEditorData,
  type BlogListItem,
  type BlogListResult,
  type BlogNewFormData,
  type BlogRow,
} from "./shared";

export async function listBlogs(
  supabase: TypedSupabaseClient,
  query: BlogListQuery,
): Promise<BlogListResult> {
  const [categories, allStatusResult] = await Promise.all([
    listBlogCategoriesWithCounts(supabase),
    supabase.from("blogs").select("status"),
  ]);

  if (allStatusResult.error) {
    throw mapSupabaseError(
      allStatusResult.error,
      "Failed to calculate blog status counts.",
    );
  }

  const counts: BlogCounts = {
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
  };
  for (const row of allStatusResult.data ?? []) {
    counts.total += 1;
    if (row.status === "published") counts.published += 1;
    else if (row.status === "draft") counts.draft += 1;
    else if (row.status === "archived") counts.archived += 1;
  }

  let dbQuery = supabase.from("blogs").select(BLOG_SELECT, { count: "exact" });

  if (query.categoryId) {
    dbQuery = dbQuery.eq("category_id", query.categoryId);
  }
  if (query.status) {
    dbQuery = dbQuery.eq("status", query.status);
  }
  if (query.isFeatured === "true") {
    dbQuery = dbQuery.eq("is_featured", true);
  } else if (query.isFeatured === "false") {
    dbQuery = dbQuery.eq("is_featured", false);
  }

  if (query.search) {
    const safeSearch = sanitizeSearchTerm(query.search);
    if (safeSearch) {
      dbQuery = dbQuery.or(
        `title.ilike.%${safeSearch}%,slug.ilike.%${safeSearch}%,excerpt.ilike.%${safeSearch}%`,
      );
    }
  }

  const sortColumn = resolveSortColumn(
    query.sortBy,
    BLOG_SORT_FIELDS,
    "updated_at",
  );
  const ascending = query.sortOrder === "asc";

  const { from, to } = getPaginationRange(query.page, query.pageSize);
  const {
    data: rows,
    count,
    error,
  } = await dbQuery
    .order(sortColumn, { ascending, nullsFirst: false })
    .order("updated_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw mapSupabaseError(error, "Failed to load blog articles.");
  }

  const blogRows = rows ?? [];
  const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));

  const coverIds = Array.from(
    new Set(
      blogRows
        .map((row) => row.cover_image_id)
        .filter((id): id is string => Boolean(id)),
    ),
  );

  const mediaMap = new Map<
    string,
    { public_url: string | null; alt_text: string }
  >();
  if (coverIds.length > 0) {
    const { data: assets } = await supabase
      .from("media_assets")
      .select("id, public_url, alt_text")
      .in("id", coverIds);

    for (const asset of assets ?? []) {
      mediaMap.set(asset.id, {
        public_url: asset.public_url,
        alt_text: asset.alt_text,
      });
    }
  }

  const items: BlogListItem[] = blogRows.map((row) => {
    const category = categoryMap.get(row.category_id);
    const cover = row.cover_image_id
      ? mediaMap.get(row.cover_image_id)
      : undefined;
    const blocks = parseStoredBlocks(row.content_blocks);

    return {
      ...row,
      category_name: category?.name ?? null,
      category_slug: category?.slug ?? null,
      category_is_visible: category?.is_visible ?? false,
      cover_image_url: cover?.public_url ?? null,
      cover_image_alt: cover?.alt_text ?? null,
      word_count: countArticleWords(blocks),
    };
  });

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.pageSize, count ?? 0),
    counts,
    categories,
  };
}

export async function getBlogNewFormData(
  supabase: TypedSupabaseClient,
): Promise<BlogNewFormData> {
  const [categories, mediaAssets] = await Promise.all([
    listBlogCategoriesWithCounts(supabase),
    listApprovedRasterMedia(supabase),
  ]);

  return { categories, mediaAssets };
}

export async function getBlogEditorData(
  supabase: TypedSupabaseClient,
  id: string,
): Promise<BlogEditorData> {
  const [blogResult, categories, mediaAssets] = await Promise.all([
    supabase.from("blogs").select(BLOG_SELECT).eq("id", id).maybeSingle(),
    listBlogCategoriesWithCounts(supabase),
    listApprovedRasterMedia(supabase),
  ]);

  if (blogResult.error) {
    throw mapSupabaseError(blogResult.error, "Failed to load blog article.");
  }

  if (!blogResult.data) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "Blog article not found.",
    });
  }

  const blocks = parseStoredBlocks(blogResult.data.content_blocks);

  return {
    blog: blogResult.data,
    blocks,
    wordCount: countArticleWords(blocks),
    categories,
    mediaAssets,
  };
}

export async function createBlog(
  ctx: AdminApiContext,
  input: BlogCreateInput,
): Promise<BlogRow> {
  await assertValidCategory(ctx.supabase, input.category_id);
  await assertUniqueBlogSlug(ctx.supabase, input.slug);

  const mediaIds = [input.cover_image_id, input.hero_image_id].filter(
    (id): id is string => Boolean(id),
  );
  if (mediaIds.length > 0) {
    await assertApprovedMediaIds(ctx.supabase, mediaIds);
  }

  if (input.status === "published" && input.is_placeholder) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Provisional articles cannot be published. Uncheck the provisional flag after editorial review.",
      fieldErrors: {
        status: [
          "Provisional articles cannot be published until reviewed and verified.",
        ],
      },
    });
  }

  const readingTimeMinutes = calculateReadingTimeMinutes(input.content_blocks);
  const publishedAt =
    input.status === "published"
      ? (input.published_at ?? new Date().toISOString())
      : (input.published_at ?? null);

  const payload: TablesInsert<"blogs"> = {
    category_id: input.category_id,
    author_id: ctx.session.userId,
    slug: input.slug,
    title: input.title,
    excerpt: input.excerpt,
    content_blocks: input.content_blocks as unknown as NonNullable<Json>,
    reading_time_minutes: readingTimeMinutes,
    cover_image_id: input.cover_image_id ?? null,
    hero_image_id: input.hero_image_id ?? null,
    seo_title: input.seo_title ?? null,
    seo_description: input.seo_description ?? null,
    is_featured: input.is_featured,
    is_placeholder: input.is_placeholder,
    status: input.status,
    published_at: publishedAt,
  };

  return runSafeMutation({
    ctx,
    action: input.status === "published" ? "publish" : "create",
    tableName: "blogs",
    errorMessage: "Failed to create blog article.",
    revalidateTags: [PUBLIC_CACHE_TAGS.blogs],
    revalidatePaths: [
      PUBLIC_ROUTE_PATHS.blogs,
      PUBLIC_ROUTE_PATHS.home,
      `/blogs/${input.slug}`,
    ],
    getRecordId: (data) => data.id,
    getNewData: (data) => ({
      slug: data.slug,
      title: data.title,
      category_id: data.category_id,
      status: data.status,
      is_featured: data.is_featured,
      is_placeholder: data.is_placeholder,
      reading_time_minutes: data.reading_time_minutes,
    }),
    execute: async () => {
      const { data, error } = await ctx.supabase
        .from("blogs")
        .insert(payload)
        .select(BLOG_SELECT)
        .single();

      return { data, error };
    },
  });
}

export async function updateBlog(
  ctx: AdminApiContext,
  id: string,
  input: BlogUpdateInput,
): Promise<BlogRow> {
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("blogs")
    .select(BLOG_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Failed to load blog article.");
  }
  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "Blog article not found.",
    });
  }

  if (input.category_id && input.category_id !== existing.category_id) {
    await assertValidCategory(ctx.supabase, input.category_id);
  }

  if (input.slug && input.slug !== existing.slug) {
    await assertUniqueBlogSlug(ctx.supabase, input.slug, id);
  }

  const mediaIds = [input.cover_image_id, input.hero_image_id].filter(
    (mid): mid is string => Boolean(mid),
  );
  if (mediaIds.length > 0) {
    await assertApprovedMediaIds(ctx.supabase, mediaIds);
  }

  const nextStatus = input.status ?? existing.status;
  const nextIsPlaceholder = input.is_placeholder ?? existing.is_placeholder;
  const nextBlocks =
    input.content_blocks ?? parseStoredBlocks(existing.content_blocks);

  if (nextStatus === "published" && nextIsPlaceholder) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Provisional articles cannot be published. Uncheck the provisional flag after editorial review.",
      fieldErrors: {
        status: [
          "Provisional articles cannot be published until reviewed and verified.",
        ],
      },
    });
  }

  if (nextStatus === "published" && nextBlocks.length === 0) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Add at least one content block before publishing.",
      fieldErrors: {
        content_blocks: ["Add at least one content block before publishing."],
      },
    });
  }

  const allowed = pickDefinedFields(
    input as Partial<Record<(typeof BLOG_ALLOWED_FIELDS)[number], unknown>>,
    BLOG_ALLOWED_FIELDS,
  ) as TablesUpdate<"blogs">;

  if (input.content_blocks !== undefined) {
    allowed.content_blocks =
      input.content_blocks as unknown as NonNullable<Json>;
    allowed.reading_time_minutes = calculateReadingTimeMinutes(
      input.content_blocks,
    );
  }

  if (
    nextStatus === "published" &&
    existing.status !== "published" &&
    !existing.published_at &&
    allowed.published_at === undefined
  ) {
    allowed.published_at = new Date().toISOString();
  }

  if (Object.keys(allowed).length === 0) {
    return existing;
  }

  const affectedPaths = [
    PUBLIC_ROUTE_PATHS.blogs,
    PUBLIC_ROUTE_PATHS.home,
    `/blogs/${existing.slug}`,
  ];
  if (input.slug && input.slug !== existing.slug) {
    affectedPaths.push(`/blogs/${input.slug}`);
  }

  const slugChanged = Boolean(input.slug && input.slug !== existing.slug);

  return runSafeMutation({
    ctx,
    action:
      nextStatus === "published" && existing.status !== "published"
        ? "publish"
        : nextStatus === "archived" && existing.status !== "archived"
          ? "archive"
          : existing.status === "published" && nextStatus !== "published"
            ? "unpublish"
            : "update",
    tableName: "blogs",
    recordId: id,
    errorMessage: "Failed to update blog article.",
    revalidateTags: [PUBLIC_CACHE_TAGS.blogs],
    revalidatePaths: affectedPaths,
    oldData: {
      slug: existing.slug,
      title: existing.title,
      category_id: existing.category_id,
      status: existing.status,
      is_featured: existing.is_featured,
      is_placeholder: existing.is_placeholder,
      reading_time_minutes: existing.reading_time_minutes,
    },
    getNewData: (data) => ({
      slug: data.slug,
      title: data.title,
      category_id: data.category_id,
      status: data.status,
      is_featured: data.is_featured,
      is_placeholder: data.is_placeholder,
      reading_time_minutes: data.reading_time_minutes,
      slug_changed: slugChanged,
    }),
    execute: async () => {
      const { data, error } = await ctx.supabase
        .from("blogs")
        .update(allowed)
        .eq("id", id)
        .select(BLOG_SELECT)
        .single();

      return { data, error };
    },
  });
}

export async function deleteBlog(
  ctx: AdminApiContext,
  id: string,
): Promise<{ id: string; deleted: true }> {
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("blogs")
    .select(BLOG_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Failed to load blog article.");
  }
  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "Blog article not found.",
    });
  }

  return runSafeMutation({
    ctx,
    action: "delete",
    tableName: "blogs",
    recordId: id,
    errorMessage: "Failed to delete blog article.",
    revalidateTags: [PUBLIC_CACHE_TAGS.blogs],
    revalidatePaths: [
      PUBLIC_ROUTE_PATHS.blogs,
      PUBLIC_ROUTE_PATHS.home,
      `/blogs/${existing.slug}`,
    ],
    oldData: {
      slug: existing.slug,
      title: existing.title,
      status: existing.status,
      is_featured: existing.is_featured,
    },
    getNewData: () => ({ deleted: true }),
    execute: async () => {
      const { error: deleteError } = await ctx.supabase
        .from("blogs")
        .delete()
        .eq("id", id);

      if (deleteError) {
        return { data: null, error: deleteError };
      }

      return {
        data: { id, deleted: true as const },
        error: null,
      };
    },
  });
}
