import {
  ApiError,
  PUBLIC_CACHE_TAGS,
  PUBLIC_ROUTE_PATHS,
  mapSupabaseError,
  runSafeMutation,
  type AdminApiContext,
  type TypedSupabaseClient,
} from "@/lib/api";
import { pickDefinedFields } from "@/lib/validations/api";
import {
  BLOG_CATEGORY_ALLOWED_FIELDS,
  type BlogCategoryCreateInput,
  type BlogCategoryUpdateInput,
} from "@/lib/validations/blogs";
import type { TablesInsert, TablesUpdate } from "@/types/database";
import {
  assertUniqueCategoryFields,
  assertValidCategory,
  BLOG_CATEGORY_SELECT,
  type BlogCategoryRow,
  type BlogCategoryWithCount,
} from "./shared";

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
