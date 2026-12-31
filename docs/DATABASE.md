# Database Schema & Security — Vidhyan Cosmic Powers (Vijayanth Solar)

Canonical reference for the Phase 2 Supabase PostgreSQL schema, Row Level Security (RLS), Storage buckets, and migration workflow.

> **Scope Guardrail:** The CMS manages **content and records only**. Website layouts, design tokens, animations, and component structures remain fixed in code. Do **not** add layout builders, theme editors, or drag-and-drop page builders.

## 1. Migration Files

Located under `supabase/migrations/` in chronological order:

1. [`20261231000001_core_schema_and_types.sql`](../supabase/migrations/20261231000001_core_schema_and_types.sql) — Extensions, domain enums, `admin_profiles`, `media_assets`, `site_settings`, `navigation_items`, `social_links`.
2. [`20261231000002_content_tables.sql`](../supabase/migrations/20261231000002_content_tables.sql) — `pages`, `page_sections`, `businesses`, `business_features`, `projects`, `project_images`, `blog_categories`, `blogs`, `reviews`, `faqs`, `enquiries`, `audit_logs`.
3. [`20261231000003_indexes_views_and_functions.sql`](../supabase/migrations/20261231000003_indexes_views_and_functions.sql) — `set_updated_at()` triggers, non-recursive role verification helpers, anti-privilege-escalation trigger on `admin_profiles`, `project_capacity_summary` view (`security_invoker = true`), and query-driven indexes.
4. [`20261231000004_rls_and_grants.sql`](../supabase/migrations/20261231000004_rls_and_grants.sql) — Explicit `REVOKE ALL` / minimal `GRANT`s, `ENABLE ROW LEVEL SECURITY` on all 17 tables, and granular RLS policies.
5. [`20261231000005_storage_buckets_and_policies.sql`](../supabase/migrations/20261231000005_storage_buckets_and_policies.sql) — `public-media` and `private-documents` Storage buckets + `storage.objects` RLS policies.

## 2. Content-to-Table Mapping

| Existing Static Source                                                      | Editable Content                                                                                                                                                                 | Target Table(s)                                                                 |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `content/company.ts` (`companyContent`, `contactContent`), `config/site.ts` | Company name, tagline, description, logos, phone, email, WhatsApp, address, working hours, default SEO                                                                           | `site_settings`, `media_assets`                                                 |
| `content/contact.ts` (`location`)                                           | Map title, description, status label, Google Maps directions URL, coordinates                                                                                                    | `site_settings`                                                                 |
| `config/navigation.ts`                                                      | Header/footer hierarchical menu items, icons, pending flags, ordering                                                                                                            | `navigation_items`                                                              |
| `content/company.ts` (`socialLinksContent`)                                 | WhatsApp, Facebook, Instagram, LinkedIn links & verification flags                                                                                                               | `social_links`                                                                  |
| `content/home.ts`                                                           | Hero, About preview, Core Businesses intro, Featured Projects intro, Energy Footprint meta, Why Choose Us, Contact section copy, Google Reviews header, Blogs header, FAQ header | `pages` (`slug = 'home'`), `page_sections`                                      |
| `content/about.ts`                                                          | Hero, Story, Vision & Mission, Portfolio overview, Core Values, Approach stages, Sustainability                                                                                  | `pages` (`slug = 'about'`), `page_sections`                                     |
| `content/company.ts` (`businessCategoriesContent`), `content/businesses.ts` | Solar Plant, Wind Mill, Power Sales metadata + solutions, process steps, benefits, wind diagram stages, infrastructure pillars, power flow nodes, sectors                        | `businesses`, `business_features`, `pages`, `page_sections`                     |
| `content/company.ts` (`projectsContent`)                                    | Project records, separate `installed` / `planned` capacity in normalized `kW`, featured flag, gallery images                                                                     | `projects`, `project_images`, `media_assets`, `project_capacity_summary` (view) |
| `content/blogs.ts`                                                          | Categories, articles, excerpts, structured `content_blocks` JSONB, reading time, hero/cover images, SEO                                                                          | `blog_categories`, `blogs`, `media_assets`                                      |
| `content/home.ts` (`googleReviewsContent`)                                  | Google Reviews quotes, reviewer name, rating (1–5), verification/placeholder flags                                                                                               | `reviews`                                                                       |
| `content/home.ts`, `content/businesses.ts`, `content/contact.ts`            | FAQs scoped to `home`, `solar-plant`, `wind-mill`, `power-sales`, `contact`, or `global`                                                                                         | `faqs`                                                                          |
| `components/*` enquiry forms (`lib/validations/enquiry.ts`)                 | Website/WhatsApp enquiry submissions, status workflow, internal notes                                                                                                            | `enquiries`                                                                     |
| Route metadata (`app/**/page.tsx`)                                          | Per-page `seo_title`, `seo_description`, `canonical_path`, `og_image_id`, `no_index`                                                                                             | `pages`                                                                         |
| `public/images/*`                                                           | Image/document metadata, storage bucket/path, alt text, illustrative flag                                                                                                        | `media_assets`                                                                  |
| Admin CMS auth & accountability                                             | Admin accounts/roles and append-only mutation log                                                                                                                                | `admin_profiles`, `audit_logs`                                                  |

## 3. Core Tables & Relationships

```text
auth.users (1) ──< (1) admin_profiles
admin_profiles (1) ──< (N) media_assets (uploaded_by, ON DELETE SET NULL)
admin_profiles (1) ──< (N) blogs (author_id, ON DELETE SET NULL)
admin_profiles (1) ──< (N) enquiries (assigned_to, ON DELETE SET NULL)
admin_profiles (1) ──< (N) audit_logs (actor_id, ON DELETE SET NULL)

media_assets (1) ──< (N) site_settings (logo / logo_dark / default_og)
media_assets (1) ──< (N) pages (hero_image / og_image)
media_assets (1) ──< (N) page_sections (image_id)
media_assets (1) ──< (N) businesses (image_id)
media_assets (1) ──< (N) business_features (image_id)
media_assets (1) ──< (N) projects (cover_image_id)
media_assets (1) ──< (N) project_images (media_asset_id, ON DELETE RESTRICT)
media_assets (1) ──< (N) blogs (cover_image / hero_image)

navigation_items (1) ──< (N) navigation_items (parent_id, ON DELETE CASCADE)
pages (1) ──< (N) page_sections (ON DELETE CASCADE)
pages (1) ──< (N) faqs (ON DELETE SET NULL)
businesses (1) ──< (N) business_features (ON DELETE CASCADE)
businesses (1) ──< (N) projects (ON DELETE RESTRICT)
businesses (1) ──< (N) faqs (ON DELETE SET NULL)
projects (1) ──< (N) project_images (ON DELETE CASCADE)
blog_categories (1) ──< (N) blogs (ON DELETE RESTRICT)
```

### Capacity Normalization & Aggregation

- `projects` stores `capacity_type` (`'installed' | 'planned'`), `capacity_value` (`numeric(12,3) >= 0`), and `capacity_unit` (`'kW' | 'MW'`).
- `capacity_kw` is a PostgreSQL **generated stored column** (`MW * 1000`, otherwise `kW`).
- Total installed and planned capacities are **never duplicated** in a summary table. They are computed dynamically by `public.project_capacity_summary` (`WITH (security_invoker = true)`) from published projects only, matching `lib/utils/capacity.ts`.

## 4. Roles & RLS Permission Matrix

Authorization uses non-recursive `SECURITY DEFINER` helpers with `SET search_path = ''` querying `public.admin_profiles` (`is_active = true`). Roles cannot be set from client metadata or `user_metadata`. A `SECURITY INVOKER` `BEFORE UPDATE` trigger prevents non-`super_admin` users from changing `id`, `role`, `is_active`, or `email` (running as invoker ensures `current_user` reflects the caller role rather than `postgres`).

Public `SELECT` policies also guard parent-child relationships so draft or hidden parents cannot leak published/visible children (`navigation_items` via cycle-safe `is_navigation_parent_visible()`, `page_sections` → `pages`, `business_features` → `businesses`, `projects` → `businesses`, `project_images` → `projects`/`businesses`/`media_assets`, `blogs` → `blog_categories`, `faqs` → optional `pages`/`businesses`).

| Table / View                         | `anon` (Public)               | `authenticated` (non-admin)   | `editor`                                          | `admin`                                           | `super_admin`                   |
| ------------------------------------ | ----------------------------- | ----------------------------- | ------------------------------------------------- | ------------------------------------------------- | ------------------------------- |
| `site_settings`                      | SELECT                        | SELECT                        | SELECT                                            | SELECT, UPDATE                                    | SELECT, UPDATE                  |
| `navigation_items`, `social_links`   | SELECT (visible)              | SELECT (visible)              | SELECT (all)                                      | ALL                                               | ALL                             |
| `pages`, `page_sections`             | SELECT (published & visible)  | SELECT (published & visible)  | SELECT, INSERT, UPDATE                            | ALL                                               | ALL                             |
| `businesses`, `business_features`    | SELECT (published & visible)  | SELECT (published & visible)  | SELECT, INSERT, UPDATE                            | ALL                                               | ALL                             |
| `projects`                           | SELECT (published)            | SELECT (published)            | SELECT, INSERT, UPDATE                            | ALL                                               | ALL                             |
| `project_images`                     | SELECT (published project)    | SELECT (published project)    | ALL                                               | ALL                                               | ALL                             |
| `project_capacity_summary` (view)    | SELECT (invoker RLS)          | SELECT (invoker RLS)          | SELECT                                            | SELECT                                            | SELECT                          |
| `blog_categories`, `blogs`           | SELECT (visible / published)  | SELECT (visible / published)  | SELECT, INSERT, UPDATE                            | ALL                                               | ALL                             |
| `reviews`, `faqs`                    | SELECT (published & visible)  | SELECT (published & visible)  | SELECT, INSERT, UPDATE                            | ALL                                               | ALL                             |
| `media_assets` (`public-media`)      | SELECT (`is_public = true`)   | SELECT (`is_public = true`)   | ALL                                               | ALL                                               | ALL                             |
| `media_assets` (`private-documents`) | NONE                          | NONE                          | NONE                                              | ALL                                               | ALL                             |
| `enquiries`                          | NONE (via validated API only) | NONE (via validated API only) | SELECT, INSERT, UPDATE                            | ALL                                               | ALL                             |
| `admin_profiles`                     | NONE                          | NONE (unless self row exists) | SELECT/UPDATE own profile (no role/status change) | SELECT/UPDATE own profile (no role/status change) | ALL                             |
| `audit_logs`                         | NONE                          | NONE                          | INSERT (own `actor_id`)                           | SELECT, INSERT (own `actor_id`)                   | SELECT, INSERT (own `actor_id`) |

## 5. Storage Strategy

| Bucket              | Public | Size Limit | Allowed MIME Types                                                              | Read                    | Write / Delete                   |
| ------------------- | ------ | ---------- | ------------------------------------------------------------------------------- | ----------------------- | -------------------------------- |
| `public-media`      | Yes    | 10 MB      | `image/jpeg`, `image/png`, `image/webp`, `image/avif`, `image/svg+xml`          | `anon`, `authenticated` | `editor`, `admin`, `super_admin` |
| `private-documents` | No     | 20 MB      | `application/pdf`, `image/jpeg`, `image/png`, `image/webp`, `text/csv`, `.xlsx` | `admin`, `super_admin`  | `admin`, `super_admin`           |

## 6. Applying Migrations to Supabase

> **Status:** All 5 migrations were applied to project `vijayanth-solar` (`pabyrujoicexccwlgsff`, `ap-south-1`) via Supabase CLI `v3.8.0` and verified (17 RLS-enabled tables, 75 `public` policies, 8 `storage.objects` policies, 52 `public` indexes, `project_capacity_summary` view with `security_invoker=true`, both Storage buckets, anonymous access restrictions, and generated [`types/database.ts`](../types/database.ts)).
>
> **Security Advisor Notes (0 Errors):** `supabase db advisors --remote --type security --level info` reports only expected `WARN` entries: `is_navigation_parent_visible` (intentionally executable by `anon`/`authenticated` for RLS), the five admin role helpers (intentionally executable by `authenticated` only; revoked from `anon`), and platform-managed `rls_auto_enable()`.

### Option A — Supabase CLI v3 (Recommended)

```bash
# 1. Authenticate with the Supabase account that owns project pabyrujoicexccwlgsff
npx supabase login

# 2. Link to your project (Project Ref is in Supabase Dashboard -> Settings -> General)
npx supabase link pabyrujoicexccwlgsff

# 3. Preview pending remote migrations without mutating remote DB
npx supabase db push --remote --dry-run

# 4. Apply migrations to the remote database (only after explicit approval)
npx supabase db push --remote

# 5. Generate TypeScript database types from the deployed schema
npx supabase gen types typescript --remote --schema public > types/database.ts
```

### Option B — Supabase Dashboard SQL Editor

Execute the 5 files in `supabase/migrations/` **strictly in numeric order** (`000001` through `000005`).

## 7. Static-Content Migration Status & Next Steps

1. ~~Apply migrations (with explicit approval) and generate `types/database.ts`.~~ _(Completed — Step 04)_
2. ~~Bootstrap the first `super_admin` user via Supabase Auth + `public.admin_profiles`.~~ _(Completed — Step 05)_
3. ~~Write and run idempotent server-only migration scripts ([`scripts/supabase-seed/migrate-content.ts`](../scripts/supabase-seed/migrate-content.ts), [`scripts/supabase-seed/media.ts`](../scripts/supabase-seed/media.ts)) to upload approved public media and seed static content from `content/*.ts` and `config/*.ts`.~~ _(Completed — Step 06)_
   - Uploaded **9 unique** public assets to `public-media` (10 local files discovered; `/images/why-choose-us-engineers.jpg` deduplicated by SHA-256 to `images/about-engineers-inspecting.jpg`; starter SVGs excluded; local files preserved).
   - Seeded **135** content rows across 13 tables (`site_settings: 1`, `social_links: 3`, `navigation_items: 9`, `pages: 7`, `page_sections: 30`, `businesses: 3`, `business_features: 38`, `projects: 4`, `project_images: 4`, `blog_categories: 4`, `blogs: 4`, `reviews: 3`, `faqs: 25`), plus `media_assets: 9`.
   - `admin_profiles` (`1`), `enquiries` (`0`), and `audit_logs` (`0`) were not modified.
   - All provisional pages, sections, businesses, features, projects, blogs, reviews, and FAQs remain `status = 'draft'` (`is_placeholder = true`; `reviews.is_verified = false`; `site_settings.is_verified = false`). Public `anon` reads return `0` draft/private rows and `project_capacity_summary` returns `0` published rows.
   - Re-running `--apply` skips all 9 storage objects, 9 `media_assets`, and 135 content rows (zero duplicates).
4. Update `services/content.service.ts` incrementally to read from Supabase with static fallback during transition, keeping UI components unchanged.
5. Build validated admin Route Handlers (`app/api/admin/...`) and CMS UI (content/records only).
