# API Architecture & Conventions — Vidhyan Cosmic Powers (Vijayanth Solar)

Canonical reference for Next.js App Router Route Handlers (`app/api/**`), shared server utilities (`lib/api/**`), module services (`services/**`), and validation schemas (`lib/validations/**`).

## 1. Shared API Foundation (`lib/api/`)

| Module                  | Purpose                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `lib/api/response.ts`   | Typed `apiSuccess`, `apiPaginated`, `apiError`, and `toErrorResponse` helpers with private cache headers      |
| `lib/api/errors.ts`     | `ApiError`, `mapSupabaseError`, and `normalizeApiError` (safe client messages, no SQL/internal leaks)         |
| `lib/api/validation.ts` | Zod helpers: `parseJsonBody`, `parseQueryParams`, `parseRouteParams`                                          |
| `lib/api/auth.ts`       | `requireAdminContext()` and `withAdminHandler()` enforcing active `super_admin` and request-scoped RLS        |
| `lib/api/security.ts`   | `assertSameOrigin()` CSRF/origin check for cookie-authenticated mutations (`POST`, `PUT`, `PATCH`, `DELETE`)  |
| `lib/api/query.ts`      | `getPaginationRange`, `buildPaginationMeta`, `sanitizeSearchTerm`, and `resolveSortColumn`                    |
| `lib/api/audit.ts`      | `recordAuditLog()` writing verified actor actions to `public.audit_logs` via RLS                              |
| `lib/api/mutation.ts`   | `runSafeMutation()` coordinating Supabase error mapping, audit logging, and cache invalidation                |
| `lib/api/cache.ts`      | `PUBLIC_CACHE_TAGS`, `PUBLIC_ROUTE_PATHS`, and `invalidatePublicContent()` (`revalidateTag`/`revalidatePath`) |
| `lib/api/index.ts`      | Barrel export for Route Handlers                                                                              |

Shared Zod schemas live in `lib/validations/api.ts` (`uuidSchema`, `slugSchema`, `contentStatusSchema`, `paginationQuerySchema`, `createListQuerySchema`, `pickDefinedFields`).

## 2. Response & Error Formats

All private/admin endpoints return `Cache-Control: private, no-store, no-cache, must-revalidate`, `Pragma: no-cache`, and `Vary: Cookie`.

**Success (`200` / `201`)**

```json
{
  "ok": true,
  "data": {}
}
```

**Paginated Success (`200`)**

```json
{
  "ok": true,
  "data": [],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 42,
    "totalPages": 3
  }
}
```

**Error (`400` / `401` / `403` / `404` / `409` / `429` / `500`)**

```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "fieldErrors": {
      "slug": [
        "Slug may only contain lowercase letters, numbers, and single hyphens."
      ]
    }
  }
}
```

Error codes: `BAD_REQUEST`, `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL_ERROR`.

### Supabase Error Mapping

| Code                      | HTTP Status | API Error Code     |
| ------------------------- | ----------- | ------------------ |
| `PGRST116`                | `404`       | `NOT_FOUND`        |
| `23505`                   | `409`       | `CONFLICT`         |
| `23503`                   | `409`       | `CONFLICT`         |
| `23514`, `22P02`, `22003` | `400`       | `VALIDATION_ERROR` |
| `42501`                   | `403`       | `FORBIDDEN`        |
| `PGRST301`, `PGRST302`    | `401`       | `UNAUTHORIZED`     |
| Unmapped / unknown        | `500`       | `INTERNAL_ERROR`   |

## 3. Authentication, Authorization & CSRF

- **Single-owner model:** Every protected `/api/admin/*` route wraps its handler in `withAdminHandler()`, which independently verifies:
  1. Same-origin / CSRF validation on non-safe methods (`POST`, `PUT`, `PATCH`, `DELETE`) via `Origin` (or `Referer` fallback) matching the request host or `NEXT_PUBLIC_SITE_URL`.
  2. Verified Supabase identity via `supabase.auth.getUser()` (never `getSession()`).
  3. Active `super_admin` row in `public.admin_profiles` (`is_active = true`).
- **RLS-first data access:** Normal admin reads and mutations use the request-scoped authenticated Supabase client (`lib/supabase/server.ts`). Never use `SUPABASE_SECRET_KEY` for routine admin CRUD.
- **No self-fetching:** Server Components call functions in `services/*` directly instead of fetching `/api/*`.

## 4. Pagination, Search, Filtering & Sorting

- Query parameters: `page` (default `1`, min `1`), `pageSize` (default `20`, range `1–100`), optional `search` (max 120 chars, LIKE wildcards escaped via `sanitizeSearchTerm`), `sortBy` (strictly allowlisted via `createListQuerySchema` / `resolveSortColumn`), `sortOrder` (`asc` | `desc`).
- Never pass raw query strings or unvalidated column names into PostgREST `.order()` or `.or()`.

## 5. Validation, Safe Mutations & Audit Logging

- Validate request bodies, route params, and query params with Zod before calling a service function.
- Use `pickDefinedFields()` or explicit field mapping in services to prevent mass assignment and unintended `null` overwrites.
- Wrap mutating admin operations in `runSafeMutation()` to consistently:
  1. Map Supabase errors to safe `ApiError` responses.
  2. Record audit entries in `public.audit_logs` using the verified `actor.userId` (with `actor_email: null` so RLS verifies `actor_id = auth.uid()`). Audit logging is best-effort application logging backed by append-only API RLS policies; it is not claimed to be tamper-proof against privileged database owners.
  3. Invalidate affected Next.js public cache tags/paths.

## 6. Implemented & Proposed Endpoints

### Implemented

| Method          | Path                                                | Purpose                                                                           |
| --------------- | --------------------------------------------------- | --------------------------------------------------------------------------------- |
| `POST`          | `/api/admin/auth/login`                             | Single-owner username/password sign-in with rate limiting                         |
| `POST`          | `/api/admin/auth/logout`                            | Sign out and clear Supabase auth cookies                                          |
| `GET`           | `/api/admin/dashboard`                              | Live counts, recent content updates, and recent audit activity                    |
| `GET/PATCH`     | `/api/admin/settings`                               | Load/update singleton `site_settings` and list approved public raster media       |
| `GET/PATCH`     | `/api/admin/social-links`                           | Load/update existing `social_links` (URL validation, order, visibility, flags)    |
| `GET/PATCH`     | `/api/admin/navigation`                             | Load/update existing `navigation_items` (labels, links, order, parent preserved)  |
| `GET/PATCH`     | `/api/admin/pages/[id]`                             | Load/update `pages` record metadata, hero fields, breadcrumbs, SEO & draft guards |
| `GET`           | `/api/admin/pages/[id]/sections`                    | List ordered `page_sections` belonging to a page ID                               |
| `PATCH`         | `/api/admin/pages/[id]/sections/[sectionId]`        | Update section copy, media, CTA links, visibility & schema-validated JSONB        |
| `GET`           | `/api/admin/businesses`                             | List fixed businesses (Solar Plant, Wind Mill, Power Sales) with counts           |
| `GET/PATCH`     | `/api/admin/businesses/[slug]`                      | Load business editor data or update allowlisted `businesses` metadata             |
| `POST/PUT`      | `/api/admin/businesses/[slug]/features`             | Add a structured `business_features` item (`POST`) or reorder a group (`PUT`)     |
| `PATCH/DEL`     | `/api/admin/businesses/[slug]/features/[featureId]` | Update or delete a `business_features` item after ownership check                 |
| `GET/POST`      | `/api/admin/projects`                               | List paginated projects (search, filters, counts, capacity summary) or create     |
| `GET/PATCH/DEL` | `/api/admin/projects/[id]`                          | Load editor data, update allowlisted fields (slug/placeholder guards), or delete  |
| `GET/POST/PUT`  | `/api/admin/projects/[id]/images`                   | List ordered gallery images, attach approved media asset, or reorder (`PUT`)      |
| `PATCH/DEL`     | `/api/admin/projects/[id]/images/[imageId]`         | Update alt text/caption/cover flag or unlink gallery image (shared media safe)    |
| `GET/POST`      | `/api/admin/blogs`                                  | List paginated articles (search, category/status/featured filters, counts) or add |
| `GET/PATCH/DEL` | `/api/admin/blogs/[id]`                             | Load article editor, update allowlisted fields (slug/placeholder guards), delete  |
| `GET/POST`      | `/api/admin/blog-categories`                        | List ordered categories with live article counts or create category               |
| `PATCH/DEL`     | `/api/admin/blog-categories/[id]`                   | Update category or delete (requires `?reassignToCategoryId=` if referenced)       |
| `GET/POST`      | `/api/admin/faqs`                                   | List paginated FAQs (search, scope/status/placeholder filters, counts) or create  |
| `GET/PATCH/DEL` | `/api/admin/faqs/[id]`                              | Load single FAQ, update allowlisted fields (scope/placeholder guards), or delete  |
| `PUT`           | `/api/admin/faqs/reorder`                           | Batch-update `display_order` for validated FAQ IDs with audit log                 |
| `GET/POST`      | `/api/admin/reviews`                                | List paginated reviews (search, status/verified/placeholder, counts) or create    |
| `GET/PATCH/DEL` | `/api/admin/reviews/[id]`                           | Load single review, update (verification/source/placeholder guards), or delete    |
| `GET/POST`      | `/api/admin/media`                                  | List public raster media with usage counts & summary (`GET`), or upload (`POST`)  |
| `GET/PATCH/DEL` | `/api/admin/media/[id]`                             | Load asset + usage references, update metadata, or delete unreferenced asset      |
| `POST`          | `/api/admin/media/[id]/replace`                     | Replace file at new unique path (preserves ID/refs, prevents stale caching)       |
| `GET`           | `/api/admin/enquiries`                              | List paginated enquiries with live DB status counts & search/category filters     |
| `GET/PATCH/DEL` | `/api/admin/enquiries/[id]`                         | Load enquiry detail, update status/internal notes, or delete enquiry              |
| `POST`          | `/api/enquiries`                                    | Public contact enquiry submission (size limit, honeypot, rate & duplicate guards) |

> **Schema & Renderer Notes (Steps 13–14 — Unresolved Gaps):**
>
> - `public.blogs` has no `display_order` column (listings sort by `published_at` / `updated_at` and `is_featured`).
> - `public.blogs` has no per-article `cover_image_alt` / `hero_image_alt` override columns; alt text is read from the shared `media_assets.alt_text` record.
> - `BlogContentBlock` and `components/sections/blogs/blog-article-body.tsx` currently support `heading`, `paragraph`, and `list` blocks only (`quote`, `link`, `image`, and `insight` blocks are omitted in the editor to preserve the JSONB contract and prevent silent drops on public render).
> - `public.reviews` has no reviewer image/avatar column (`reviewer_image_id` / `avatar_url`). Managed testimonial counts in `/admin/reviews` reflect CMS records only and are distinct from live Google Business Profile aggregate ratings (no Google API sync in Step 14).

### Proposed Module Endpoints (Future Steps)

Prefer explicit module-specific routes (no generic unrestricted table CRUD):

| Module                 | Proposed Routes                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Pages & Fixed Sections | `GET /api/admin/pages`, `GET/PATCH /api/admin/pages/[slug]`, `PATCH /api/admin/pages/[slug]/sections/[sectionKey]`               |
| Businesses & Features  | `GET /api/admin/businesses`, `GET/PATCH /api/admin/businesses/[id]`, `POST/PATCH/DELETE /api/admin/businesses/[id]/features`     |
| Projects & Galleries   | `GET/POST /api/admin/projects`, `GET/PATCH/DELETE /api/admin/projects/[id]`, `POST/PATCH/DELETE /api/admin/projects/[id]/images` |
| Blogs & Categories     | `GET/POST /api/admin/blogs`, `GET/PATCH/DELETE /api/admin/blogs/[id]`, `GET/POST/PATCH/DELETE /api/admin/blog-categories`        |
| FAQs & Reviews         | `GET/POST/PATCH/DELETE /api/admin/faqs`, `GET/POST/PATCH/DELETE /api/admin/reviews`                                              |
| Media & Enquiries      | `GET/POST/DELETE /api/admin/media`, `GET/PATCH /api/admin/enquiries/[id]`                                                        |

## 7. Cache Invalidation Strategy

When public pages read from Supabase (`services/content.service.ts`):

- Public loaders use Next.js 16 `"use cache"` with `cacheLife("hours")` and `cacheTag(...)` using `PUBLIC_CACHE_TAGS` (`cms:settings`, `cms:navigation`, `cms:social-links`, `cms:pages`, `cms:businesses`, `cms:projects`, `cms:blogs`, `cms:blog-categories`, `cms:reviews`, `cms:faqs`, `cms:media`).
- Admin mutations (including media metadata edits, image replacement, and deletions in `services/admin-media.service.ts`) call `invalidatePublicContent({ tags, paths })`, which runs `revalidateTag(tag, { expire: 0 })` and `revalidatePath(path)` so unpublished, archived, hidden, or deleted content is never served stale.
- Dynamic blog routes (`/blogs/[slug]`) set `export const instant = false` so newly published slugs resolve without rebuilding and unpublished slugs trigger the Not Found boundary.
- Authenticated `/api/admin/*` and `/admin/*` routes are never publicly cached.
