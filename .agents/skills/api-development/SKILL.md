---
name: api-development
description: Standards for Next.js App Router Route Handlers, Zod validation, typed responses, auth/role checks, and shared server services.
---

# API Development (Phase 2)

## Purpose

Define permanent standards for backend endpoints inside Next.js App Router (`app/api/.../route.ts`).

## Required Reference Documents

- `AGENTS.md`
- `docs/API.md`
- `docs/BACKEND.md`
- `docs/DATABASE.md`
- `docs/ARCHITECTURE.md`

## Step-by-Step Workflow

1. Place business logic in shared server-side functions under `services/` so Server Components and Route Handlers reuse the same logic without HTTP self-fetching.
2. Create explicit module-specific `app/api/admin/<resource>/route.ts` handlers (never generic unrestricted table CRUD endpoints).
3. Reuse `lib/api/` (`withAdminHandler`, `apiSuccess`, `apiPaginated`, `apiError`, `parseJsonBody`, `parseQueryParams`, `parseRouteParams`, `runSafeMutation`, `PUBLIC_CACHE_TAGS`).
4. Validate incoming bodies, route params, and query params with Zod schemas in `lib/validations/`. Use `pickDefinedFields()` and allowlisted sorting (`createListQuerySchema`) to prevent mass assignment and unsafe queries.
5. Verify authentication (`getUser()`, never `getSession()`) and active `super_admin` authorization independently on every protected handler using the request-scoped authenticated Supabase client (never `SUPABASE_SECRET_KEY` for routine CRUD).
6. Enforce same-origin / CSRF protection (`assertSameOrigin`, enabled by default in `withAdminHandler`) on cookie-authenticated mutations.
7. Enforce RLS in Supabase PostgreSQL as defense in depth and record important mutations in `public.audit_logs` via `recordAuditLog()` / `runSafeMutation()`.
8. Return typed, consistent JSON responses with explicit HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `429`, `500`), `Cache-Control: private, no-store, no-cache, must-revalidate`, and safe error messages (no SQL internals, stack traces, or secrets).
9. Call `invalidatePublicContent({ tags, paths })` after mutations that affect future cached public reads.

## Mandatory Constraints

- No separate Express.js or NestJS server.
- No client-controlled admin roles.
- No hardcoded credentials or `NEXT_PUBLIC_`-prefixed server secrets.
- No public caching of authenticated or private data.
- Admin CMS manages content and records only (no layout builder, theme editor, or drag-and-drop page builder).

## Validation Checklist

- [ ] Request body/query validated with Zod.
- [ ] Auth and server-side role authorization enforced before mutation.
- [ ] RLS verified on underlying tables.
- [ ] Private/admin responses marked non-cacheable.
- [ ] Typed error and success responses tested.
