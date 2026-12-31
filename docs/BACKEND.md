# Backend Architecture — Vidhyan Cosmic Powers (Vijayanth Solar)

This document defines the permanent backend architecture and security standards for **Phase 2 (Supabase Integration & Dynamic Backend)** and **Phase 3 (Admin CMS)**.

## 1. Architecture Overview

- **API Layer:** Next.js App Router Route Handlers (`app/api/.../route.ts`). No separate Express/NestJS backend.
- **Database, Auth & Storage:** Supabase PostgreSQL, Supabase Auth, and Supabase Storage.
- **Client Integration:** `@supabase/supabase-js` and `@supabase/ssr` using `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. No secret or service-role key is required for normal application requests.
- **Session Handling:** Request-scoped SSR clients (`lib/supabase/server.ts`), browser client (`lib/supabase/client.ts`), and session refresh helper (`lib/supabase/proxy.ts`) invoked by root `proxy.ts` **only** for future auth and admin routes so public pages keep full static/Cache Components performance.

## 2. Environment Variables

| Variable                               | Scope                  | Purpose                                                                                                                      |
| -------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | Public                 | Canonical site URL for metadata and redirects                                                                                |
| `NEXT_PUBLIC_ALLOW_INDEXING`           | Public                 | Controls `robots.index` (`false` on staging)                                                                                 |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`          | Public                 | Verified WhatsApp business number (optional)                                                                                 |
| `NEXT_PUBLIC_SUPABASE_URL`             | Public                 | Supabase project HTTPS URL                                                                                                   |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public                 | Supabase publishable client key (RLS-scoped)                                                                                 |
| `SUPABASE_SECRET_KEY`                  | Server-only (optional) | Reserved strictly for trusted server-side admin operations; never required by default and never prefixed with `NEXT_PUBLIC_` |
| `ADMIN_LOGIN_EMAIL`                    | Server-only            | Internal Supabase Auth email mapped from the single-owner login username on the server                                       |
| `ADMIN_LOGIN_USERNAME`                 | Server-only (optional) | Optional override for the single-owner login username (defaults to `admin`)                                                  |
| `ENABLE_DEMO_PREVIEW`                  | Server-only (optional) | Set to `true` only in private demo environments to show isolated sample projects & capacity when no projects are published   |

Never commit `.env.local` or print/expose real credentials. Keep `.env.example` updated with placeholders only.

## 3. Supabase Client & Auth Standards

1. **Browser Client (`lib/supabase/client.ts`):** Uses `createBrowserClient<Database>` for client-side auth/interactions.
2. **Server Client (`lib/supabase/server.ts`):** Creates a fresh request-scoped `createServerClient<Database>` using `await cookies()` from `next/headers`. Never share a server client instance across requests.
3. **Public Cached Client (`lib/supabase/public.ts`):** Session-independent `createClient<Database>` (no cookies, no `SUPABASE_SECRET_KEY`, `persistSession: false`) used strictly inside `"use cache"` public loaders in `services/content.service.ts`, enforcing anonymous PostgreSQL RLS.
4. **Proxy Session Helper (`lib/supabase/proxy.ts` + root `proxy.ts`):**
   - Scoped via `config.matcher` to admin and auth routes (`/admin/:path*`, `/api/admin/:path*`, `/auth/:path*`, `/login`).
   - Calls `supabase.auth.getClaims()` (verified JWT claims) immediately after `createServerClient` — never trusts `getSession()` for authorization.
   - Preserves refreshed cookies on both the request and response.
   - Redirects unauthenticated `/admin` page requests (except `/admin/login`) to `/admin/login` with a sanitized `next` parameter.
   - Sets `Cache-Control: private, no-store, no-cache, must-revalidate` and `Vary: Cookie` on proxied responses so authenticated responses are never publicly cached.
5. **Admin Authentication & Authorization (`lib/auth/`, `app/api/admin/auth/`):**
   - Single-owner login UI at `/admin/login` accepts username and password (no public signup, forgot-password, editor, or multi-user UI). Public signups are disabled in Supabase Auth (`auth.enable_signup = false`).
   - `POST /api/admin/auth/login` validates input with Zod (`lib/validations/auth.ts`), applies in-memory sliding-window abuse protection (`lib/auth/rate-limit.ts` — single-instance; pair with Redis/Upstash or WAF in multi-instance production), maps the username server-side via `ADMIN_LOGIN_EMAIL`, signs in via Supabase SSR client, verifies an active `super_admin` row in `public.admin_profiles`, returns generic errors on invalid credentials, and enforces safe `/admin` redirects (`lib/auth/redirect.ts`).
   - `POST /api/admin/auth/logout` signs out via Supabase SSR client with `private, no-store` headers.
   - `verifyAdminSession()`, `requireAdminPage()`, and `requireAdminApi()` in `lib/auth/admin.ts` always verify `supabase.auth.getUser()` and an active `super_admin` row in `public.admin_profiles`. The UI displays only `"Admin"`.
   - Demo credentials provisioned during Step 05 are strictly for local demo use and **must** be replaced with a strong password before public deployment.
   - Admin routes live under `app/admin/` (isolated from `app/(public)/layout.tsx`) with `robots: { index: false, follow: false }` and no public header, footer, loader, or cinematic animations.
6. **Defense in Depth:** Proxy checks are strictly for session refresh and UX redirects. Every protected Route Handler, Server Action, and data mutation **must** independently verify authentication, role authorization, and database RLS.

## 4. Permanent Backend Requirements

- **Next.js Route Handlers** for admin CRUD APIs (`app/api/admin/.../route.ts`).
- **Server-side input validation** using existing Zod schemas in `lib/validations/`.
- **Authentication & role authorization** on every protected operation. Roles must be managed server-side (database/app metadata), never from client-controlled payloads or `user_metadata`.
- **Row Level Security (RLS)** enabled on all exposed application tables.
  - Published content (`published = true` / approved status) is readable publicly.
  - Drafts, enquiries, audit records, and admin-only data are restricted to authenticated, authorized users.
- **Shared server-side service functions** (`services/*.service.ts`) so Server Components and Route Handlers reuse the same business logic without HTTP self-fetching.
- **Typed database models** generated via Supabase CLI after schema creation.
- **Version-controlled SQL migrations** (no manual unrecorded dashboard-only schema drift).
- **Secure media uploads** via Supabase Storage with MIME-type allowlists, size limits, sanitized paths, and authenticated admin upload policies.
- **Consistent API responses & error handling** with explicit HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `500`) and safe error messages (no stack traces, SQL internals, or secrets).
- **No hardcoded credentials** and no `NEXT_PUBLIC_`-prefixed server secrets.
- **No public caching** of authenticated, admin, or private data (`Cache-Control: private, no-store`).

## 5. Admin CMS Scope Guardrail

When Phase 3 (Admin CMS) is built, it manages **website content and records only** (company info, services/businesses, projects, galleries, blogs, capacity metrics, contact settings, social links, navigation, SEO metadata, and enquiries).

**Explicitly out of scope:** no layout builder, no theme editor, and no drag-and-drop page builder.

## 6. Database Schema & Migrations

See [`docs/DATABASE.md`](./DATABASE.md) for the normalized 17-table schema, content-to-table mapping, RLS permission matrix, Storage buckets, and migration execution instructions. Version-controlled SQL migrations live under `supabase/migrations/` and must be applied in order (`000001`–`000005`). Never apply remote migrations or reset a database without explicit approval.

- **Public Enquiry Insertion (`POST /api/enquiries`):** Anonymous direct `INSERT` into `public.enquiries` remains disabled by RLS. Public submissions pass through `services/public-enquiries.service.ts`, which uses the narrowly scoped server-only client (`lib/supabase/service-role.ts`, `SUPABASE_SECRET_KEY`) strictly after Zod validation, 16 KB payload limit, honeypot filtering, per-IP sliding-window burst limiting, and durable PostgreSQL-backed per-sender rate limits and 5-minute duplicate detection. Only allowlisted columns are written (`source: "website_form"`, `enquiry_status: "new"`).
- **Secure Media Uploads (`lib/media/validate.ts`, `services/admin-media.service.ts`):** Admin uploads accept approved public raster formats only (`image/jpeg`, `image/png`, `image/webp`, `image/avif`, max 10 MB), validate binary magic bytes and extension agreement, reject executables and untrusted SVGs, detect duplicates via SHA-256 hashing, store files at unique paths (`uploads/YYYY/MM/<slug>-<hex>.<ext>`), roll back orphaned storage objects on failed DB writes, preserve IDs on replacement with fresh cache-busting paths, and block deletion of any asset referenced by relational FKs or JSONB content.

## 7. Local Verification

Run `npm run check:supabase` to verify environment variables, Supabase HTTPS connectivity, Auth health endpoint reachability, and credential acceptance without creating tables, mutating data, or exposing a diagnostic HTTP endpoint.

Note: `check:supabase` distinguishes **connectivity**, **credential validation**, and **database access** — it does not claim CRUD verification before schema tables exist.

## 8. Private Demo Preview Mode

Sample project records and sample capacity figures are isolated in `lib/demo/sample-projects.ts` so the approved portfolio and capacity layouts can be reviewed during private client demos without publishing unverified records to Supabase.

- **Enable (private demo only):** Set `ENABLE_DEMO_PREVIEW=true` in `.env.local` (server-only — **never** prefix with `NEXT_PUBLIC_`).
- **Behavior when enabled:** Only when Supabase returns **zero** published projects, `services/content.service.ts` falls back to `DEMO_SAMPLE_PROJECTS` and `DEMO_CAPACITY_SUMMARY`, and displays explicit preview disclaimers clarifying that the data is illustrative and not verified company achievements.
- **Unverified DB records remain safe:** The 4 sample project rows and 3 placeholder review rows stay `status = 'draft'` in Supabase.
- **How to disable for production:**
  1. Remove `ENABLE_DEMO_PREVIEW` from the server environment (or set `ENABLE_DEMO_PREVIEW=false`).
  2. Restart/redeploy the Next.js server.
  3. Confirm that `/`, `/businesses/solar-plant`, and `/businesses/wind-mill` show zero sample projects and `TBD` capacity until real verified projects are published in Admin.
