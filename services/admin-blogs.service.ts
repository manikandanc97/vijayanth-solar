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
  type PaginationMeta,
  type TypedSupabaseClient,
} from "@/lib/api";
import {
  calculateReadingTimeMinutes,
  countArticleWords,
} from "@/lib/utils/reading-time";
import { pickDefinedFields } from "@/lib/validations/api";
import {
  BLOG_ALLOWED_FIELDS,
  BLOG_CATEGORY_ALLOWED_FIELDS,
  BLOG_SORT_FIELDS,
  blogContentBlocksSchema,
  type BlogCategoryCreateInput,
  type BlogCategoryUpdateInput,
  type BlogCreateInput,
  type BlogListQuery,
  type BlogUpdateInput,
} from "@/lib/validations/blogs";
import {
  assertApprovedMediaIds,
  MEDIA_ASSET_SELECT,
} from "@/services/admin-pages.service";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type { BlogContentBlock } from "@/types/content";
import type {
  Json,
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/types/database";

export type BlogRow = Tables<"blogs">;
export type BlogCategoryRow = Tables<"blog_categories">;

export interface BlogCategoryWithCount extends BlogCategoryRow {
  article_count: number;
}

export interface BlogListItem extends BlogRow {
  category_name: string | null;
  category_slug: string | null;
  category_is_visible: boolean;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  word_count: number;
}

export interface BlogCounts {
  total: number;
  published: number;
  draft: number;
  archived: number;
}

export interface BlogListResult {
  items: BlogListItem[];
  pagination: PaginationMeta;
  counts: BlogCounts;
  categories: BlogCategoryWithCount[];
}

export interface BlogNewFormData {
  categories: BlogCategoryWithCount[];
  mediaAssets: MediaAssetOption[];
}

export interface BlogEditorData {
  blog: BlogRow;
  blocks: BlogContentBlock[];
  wordCount: number;
  categories: BlogCategoryWithCount[];
  mediaAssets: MediaAssetOption[];
}

const BLOG_SELECT =
  "id, category_id, author_id, slug, title, excerpt, content_blocks, reading_time_minutes, cover_image_id, hero_image_id, seo_title, seo_description, is_featured, is_placeholder, status, published_at, created_at, updated_at";

const BLOG_CATEGORY_SELECT =
  "id, slug, name, description, display_order, is_visible, created_at, updated_at";

const APPROVED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

function parseStoredBlocks(raw: Json): BlogContentBlock[] {
  const parsed = blogContentBlocksSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }
  return [];
}

async function listApprovedRasterMedia(
  supabase: TypedSupabaseClient,
): Promise<MediaAssetOption[]> {
  const { data, error } = await supabase
    .from("media_assets")
    .select(MEDIA_ASSET_SELECT)
    .eq("is_public", true)
    .in("mime_type", [...APPROVED_IMAGE_MIMES])
    .order("file_name", { ascending: true });

  if (error) {
    throw mapSupabaseError(error, "Failed to load media assets.");
  }

  return data ?? [];
}

async function assertValidCategory(
  supabase: TypedSupabaseClient,
  categoryId: string,
): Promise<BlogCategoryRow> {
  const { data, error } = await supabase
    .from("blog_categories")
    .select(BLOG_CATEGORY_SELECT)
    .eq("id", categoryId)
    .maybeSingle();

  if (error) {
    throw mapSupabaseError(error, "Failed to validate blog category.");
  }

  if (!data) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Selected blog category does not exist.",
      fieldErrors: {
        category_id: ["Selected blog category does not exist."],
      },
    });
  }

  return data;
}

async function assertUniqueBlogSlug(
  supabase: TypedSupabaseClient,
  slug: string,
  excludeBlogId?: string,
): Promise<void> {
  let query = supabase.from("blogs").select("id").eq("slug", slug);
  if (excludeBlogId) {
    query = query.neq("id", excludeBlogId);
  }
  const { data, error } = await query.maybeSingle();
  if (error) {
    throw mapSupabaseError(error, "Failed to verify slug uniqueness.");
  }
  if (data) {
    throw new ApiError({
      status: 409,
      code: "CONFLICT",
      message: `An article with slug "${slug}" already exists.`,
      fieldErrors: {
        slug: [`Slug "${slug}" is already in use by another article.`],
      },
    });
  }
}

async function assertUniqueCategoryFields(
  supabase: TypedSupabaseClient,
  fields: { name?: string; slug?: string },
  excludeCategoryId?: string,
): Promise<void> {
  if (fields.slug) {
    let query = supabase
      .from("blog_categories")
      .select("id")
      .eq("slug", fields.slug);
    if (excludeCategoryId) {
      query = query.neq("id", excludeCategoryId);
    }
    const { data, error } = await query.maybeSingle();
    if (error) {
      throw mapSupabaseError(error, "Failed to verify category slug.");
    }
    if (data) {
      throw new ApiError({
        status: 409,
        code: "CONFLICT",
        message: `A category with slug "${fields.slug}" already exists.`,
        fieldErrors: {
          slug: [`Slug "${fields.slug}" is already in use.`],
        },
      });
    }
  }

  if (fields.name) {
    let query = supabase
      .from("blog_categories")
      .select("id")
      .ilike("name", fields.name);
    if (excludeCategoryId) {
      query = query.neq("id", excludeCategoryId);
    }
    const { data, error } = await query.maybeSingle();
    if (error) {
      throw mapSupabaseError(error, "Failed to verify category name.");
    }
    if (data) {
      throw new ApiError({
        status: 409,
        code: "CONFLICT",
        message: `A category named "${fields.name}" already exists.`,
        fieldErrors: {
          name: [`Category name "${fields.name}" is already in use.`],
        },
      });
    }
  }
}

/**
 * Lists all blog categories ordered by display_order with live article counts.
 */
export async function listBlogCategoriesWithCounts(
  supabase: TypedSupabaseClient,
): Promise<BlogCategoryWithCount[]> {
  const [categoriesResult, blogsResult] = await Promise.all([
    supabase
      .from("blog_categories")
      .select(BLOG_CATEGORY_SELECT)
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase.from("blogs").select("id, category_id"),
  ]);

  if (categoriesResult.error) {
    throw mapSupabaseError(
      categoriesResult.error,
      "Failed to load blog categories.",
    );
  }
  if (blogsResult.error) {
    throw mapSupabaseError(
      blogsResult.error,
      "Failed to count articles per category.",
    );
  }

  const countByCategory = new Map<string, number>();
  for (const row of blogsResult.data ?? []) {
    countByCategory.set(
      row.category_id,
      (countByCategory.get(row.category_id) ?? 0) + 1,
    );
  }

  return (categoriesResult.data ?? []).map((cat) => ({
    ...cat,
    article_count: countByCategory.get(cat.id) ?? 0,
  }));
}

export async function createBlogCategory(
  ctx: AdminApiContext,
  input: BlogCategoryCreateInput,
): Promise<BlogCategoryRow> {
  await assertUniqueCategoryFields(ctx.supabase, {
    name: input.name,
    slug: input.slug,
  });

  const payload: TablesInsert<"blog_categories"> = {
    name: input.name,
    slug: input.slug,
    description: input.description ?? null,
    display_order: input.display_order,
    is_visible: input.is_visible,
  };

  return runSafeMutation({
    ctx,
    action: "create",
    tableName: "blog_categories",
    errorMessage: "Failed to create blog category.",
    revalidateTags: [PUBLIC_CACHE_TAGS.blogCategories, PUBLIC_CACHE_TAGS.blogs],
    revalidatePaths: [PUBLIC_ROUTE_PATHS.blogs],
    getRecordId: (data) => data.id,
    getNewData: (data) => ({
      name: data.name,
      slug: data.slug,
      display_order: data.display_order,
      is_visible: data.is_visible,
    }),
    execute: async () => {
      const { data, error } = await ctx.supabase
        .from("blog_categories")
        .insert(payload)
        .select(BLOG_CATEGORY_SELECT)
        .single();

      return { data, error };
    },
  });
}

export async function updateBlogCategory(
  ctx: AdminApiContext,
  id: string,
  input: BlogCategoryUpdateInput,
): Promise<BlogCategoryRow> {
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("blog_categories")
    .select(BLOG_CATEGORY_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Failed to load blog category.");
  }
  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "Blog category not found.",
    });
  }

  await assertUniqueCategoryFields(
    ctx.supabase,
    {
      name:
        input.name && input.name.toLowerCase() !== existing.name.toLowerCase()
          ? input.name
          : undefined,
      slug: input.slug && input.slug !== existing.slug ? input.slug : undefined,
    },
    id,
  );

  const allowed = pickDefinedFields(
    input as Partial<
      Record<(typeof BLOG_CATEGORY_ALLOWED_FIELDS)[number], unknown>
    >,
    BLOG_CATEGORY_ALLOWED_FIELDS,
  ) as TablesUpdate<"blog_categories">;

  if (Object.keys(allowed).length === 0) {
    return existing;
  }

  return runSafeMutation({
    ctx,
    action: "update",
    tableName: "blog_categories",
    recordId: id,
    errorMessage: "Failed to update blog category.",
    revalidateTags: [PUBLIC_CACHE_TAGS.blogCategories, PUBLIC_CACHE_TAGS.blogs],
    revalidatePaths: [PUBLIC_ROUTE_PATHS.blogs, PUBLIC_ROUTE_PATHS.home],
    oldData: {
      name: existing.name,
      slug: existing.slug,
      display_order: existing.display_order,
      is_visible: existing.is_visible,
    },
    getNewData: (data) => ({
      name: data.name,
      slug: data.slug,
      display_order: data.display_order,
      is_visible: data.is_visible,
    }),
    execute: async () => {
      const { data, error } = await ctx.supabase
        .from("blog_categories")
        .update(allowed)
        .eq("id", id)
        .select(BLOG_CATEGORY_SELECT)
        .single();

      return { data, error };
    },
  });
}

/**
 * Deletes a blog category. If articles reference it, deletion is blocked
 * unless `reassignToCategoryId` is explicitly supplied to reassign them first.
 */
export async function deleteBlogCategory(
  ctx: AdminApiContext,
  id: string,
  options?: { reassignToCategoryId?: string },
): Promise<{ id: string; deleted: true; reassignedCount: number }> {
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("blog_categories")
    .select(BLOG_CATEGORY_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Failed to load blog category.");
  }
  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "Blog category not found.",
    });
  }

  const { count: refCount, error: countError } = await ctx.supabase
    .from("blogs")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);

  if (countError) {
    throw mapSupabaseError(countError, "Failed to check category references.");
  }

  const referencedArticles = refCount ?? 0;
  let reassignedCount = 0;

  if (referencedArticles > 0) {
    const targetId = options?.reassignToCategoryId;
    if (!targetId) {
      throw new ApiError({
        status: 409,
        code: "CONFLICT",
        message: `Cannot delete "${existing.name}" because ${referencedArticles} ${referencedArticles === 1 ? "article uses" : "articles use"} it. Reassign those articles to another category first.`,
        fieldErrors: {
          reassignToCategoryId: [
            "Select a destination category to reassign referenced articles.",
          ],
        },
      });
    }

    if (targetId === id) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message:
          "Destination category must be different from the category being deleted.",
      });
    }

    await assertValidCategory(ctx.supabase, targetId);

    const { error: reassignError } = await ctx.supabase
      .from("blogs")
      .update({ category_id: targetId })
      .eq("category_id", id);

    if (reassignError) {
      throw mapSupabaseError(
        reassignError,
        "Failed to reassign articles before deleting category.",
      );
    }

    reassignedCount = referencedArticles;
  }

  return runSafeMutation({
    ctx,
    action: "delete",
    tableName: "blog_categories",
    recordId: id,
    errorMessage: "Failed to delete blog category.",
    revalidateTags: [PUBLIC_CACHE_TAGS.blogCategories, PUBLIC_CACHE_TAGS.blogs],
    revalidatePaths: [PUBLIC_ROUTE_PATHS.blogs, PUBLIC_ROUTE_PATHS.home],
    oldData: {
      name: existing.name,
      slug: existing.slug,
      referenced_articles: referencedArticles,
    },
    getNewData: () => ({
      deleted: true,
      reassigned_to: options?.reassignToCategoryId ?? null,
      reassigned_count: reassignedCount,
    }),
    execute: async () => {
      const { error: deleteError } = await ctx.supabase
        .from("blog_categories")
        .delete()
        .eq("id", id);

      if (deleteError) {
        return { data: null, error: deleteError };
      }

      return {
        data: { id, deleted: true as const, reassignedCount },
        error: null,
      };
    },
  });
}

/**
 * Lists blog articles with search, category filter, status filter,
 * featured filter, sorting, pagination, and global status counts.
 */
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

/**
 * Permanently deletes a blog article. Shared `media_assets` are never deleted.
 */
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
