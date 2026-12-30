---
description: Create a new Next.js App Router page using shared layouts, typed content services, metadata, and strict Tailwind tokens.
---

# Create Page Workflow

1. Read `AGENTS.md`, `docs/ARCHITECTURE.md`, and `docs/IMPLEMENTATION-PLAN.md`.
2. Confirm the route belongs to the current phase and check `docs/DESIGN.md` for layout tokens.
3. Add the route file under `app/<route>/page.tsx` as a Server Component using typed Next.js 16 route props if dynamic.
4. Export Next.js `metadata` with page-specific title and description without hardcoding an unverified production domain.
5. Load data via `services/content.service.ts`.
6. Compose sections using `Container`, `Section`, `SectionHeading`, and shared UI primitives.
7. Ensure a single `<h1>`, logical heading hierarchy, and skip-link compatibility (`id="main-content"`).
8. Run `npm run check` and `npm run build`.
9. Report files created/changed and actual verification results.
