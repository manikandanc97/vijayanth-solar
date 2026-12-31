---
name: supabase-integration
description: Guide for Supabase PostgreSQL, Storage, Auth, RLS, SSR clients, and migrations for Vijayanth Solar Phase 2+.
---

# Supabase Integration (Phase 2)

## Purpose

Enforce secure, consistent conventions for Supabase Auth, SSR clients, PostgreSQL, Storage, RLS, and migrations in Next.js 16.

## Required Reference Documents

- `AGENTS.md`
- `docs/BACKEND.md`
- `docs/ARCHITECTURE.md`
- `.env.example`

## Established Clients & Proxy

- `lib/supabase/client.ts` — browser client (`createBrowserClient`).
- `lib/supabase/server.ts` — request-specific server client (`createServerClient` + `await cookies()`).
- `lib/supabase/proxy.ts` — session refresh helper calling `supabase.auth.getClaims()` and setting `Cache-Control: private, no-store` headers.
- `proxy.ts` — root Next.js 16 proxy scoped to auth/admin routes (`/admin/:path*`, `/api/admin/:path*`, `/auth/:path*`, `/login`) to preserve static/Cache Components behavior on public pages.

## Step-by-Step Workflow

1. Use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from `.env.local` (never committed, never printed).
2. Run `npm run check:supabase` to verify connectivity and credential validation before schema work.
3. Keep SQL migrations version-controlled and enable RLS on every exposed table from day one.
4. Separate public published-content reads (`published = true`) from authenticated, role-verified admin writes.
5. Generate TypeScript database types after schema creation.
6. Restrict Storage buckets by MIME type, size limit, and authenticated admin upload policies.
7. Abstract data access behind `services/*.service.ts`.

## Mandatory Constraints

- Use verified auth claims (`getClaims()`) or `getUser()`, never `getSession()`, for authorization.
- Never treat proxy-level checks as a replacement for API authorization and RLS.
- Never rely on client-controlled roles (e.g., `user_metadata` or request body flags).
- Do not require `SUPABASE_SECRET_KEY` for normal app routes; if ever used for trusted server-only tasks, never prefix it with `NEXT_PUBLIC_` or import it in Client Components.
- Never publicly cache authenticated or private responses.

## Prohibited Practices

- Hardcoding credentials or printing secrets.
- Creating publicly exposed diagnostic API routes.
- Bypassing RLS on public or unverified routes.
- Adding a layout builder, theme editor, or drag-and-drop page builder to the CMS.
