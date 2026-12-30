---
name: nextjs-architecture
description: Maintain proper Next.js 16 App Router architecture, Server/Client boundaries, and data access. Use when creating routes, layouts, data loaders, or interactive components.
---

# Next.js Architecture

## Purpose

Keep the application aligned with Next.js `16.5.3` App Router conventions and ready for Phase 2 backend integration.

## When to Use

- Adding pages, layouts, metadata, or route conventions under `app/`.
- Deciding whether a component should be a Server or Client Component.
- Connecting UI components to data in `services/`.

## Required Reference Documents

- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- Relevant guides under `node_modules/next/dist/docs/`

## Step-by-Step Workflow

1. Check `node_modules/next/dist/docs/` if using unfamiliar Next.js 16 APIs.
2. Keep pages and layouts as Server Components.
3. Read business data through `services/content.service.ts`.
4. Isolate state, event handlers, and interactive Radix primitives into small `"use client"` leaf components.
5. Add page-level `metadata` without hardcoding an unverified production domain.
6. Run `npm run typecheck`, `npm run lint`, and `npm run build`.

## Mandatory Constraints

- Never set `output: "export"`.
- Never mark an entire page or homepage as `"use client"`.
- Never fetch the app's own API routes from Server Components.

## Validation Checklist

- [ ] Server Components are the default; `"use client"` boundaries are minimal.
- [ ] Typed route props (`LayoutProps`, `PageProps`) are used where applicable.
- [ ] `next/image`, `next/link`, and `next/font/google` are used appropriately.
- [ ] `npm run build` succeeds without suppressing errors.

## Expected Output

Clean, statically renderable Next.js 16 App Router code with clear server/client separation.

## Prohibited Practices

- Adding Pages Router files (`pages/`).
- Using `useEffect` for static data fetching.
- Disabling Next.js build or TypeScript checks.
