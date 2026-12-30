---
name: supabase-integration
description: Future Phase 2 guide for Supabase PostgreSQL, Storage, Auth, RLS, and migrations. Documentation-only during Phase 1 — do not install Supabase yet.
---

# Supabase Integration (Phase 2 — Future)

## Purpose

Document secure conventions for integrating Supabase PostgreSQL, Storage, and Authentication when Phase 2 begins.

## When to Use

- Only during **Phase 2 (Dynamic Backend Integration)** after explicit approval.
- **Documentation-only during Phase 1.** Do not install `@supabase/*` or require Supabase env vars now.

## Required Reference Documents

- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `.env.example`

## Step-by-Step Workflow (Phase 2)

1. Provision Supabase project and store keys in local `.env.local` (never committed).
2. Enable Row Level Security (RLS) on every table from day one.
3. Separate public published-content reads (`published = true`) from authenticated admin writes.
4. Keep migrations version-controlled and generate TypeScript database types.
5. Restrict Storage buckets by file type, size, and authenticated admin upload policies.
6. Swap `services/content.service.ts` internals to read from Supabase without rewriting UI components.

## Mandatory Constraints

- `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only; never expose in browser code or `NEXT_PUBLIC_*`.
- Never bypass RLS on public routes.

## Validation Checklist (Phase 2)

- [ ] RLS enabled and verified on all tables.
- [ ] Migrations tracked in version control.
- [ ] Generated types match database schema.
- [ ] No secrets committed to Git.

## Expected Output

Secure, RLS-protected Supabase integration cleanly abstracted behind `services/`.

## Prohibited Practices

- Installing Supabase during Phase 1 static setup.
- Using service-role credentials in Client Components.
- Storing unauthenticated admin bypass tokens.
