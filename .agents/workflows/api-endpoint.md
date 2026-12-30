---
description: Future Phase 2 workflow for implementing a validated Next.js App Router Route Handler. Do not use during Phase 1 static website work.
---

# API Endpoint Workflow (Phase 2 — Future)

1. Confirm the project has entered **Phase 2 (Dynamic Backend Integration)**. Do not create placeholder production APIs during Phase 1.
2. Read `AGENTS.md`, `docs/ARCHITECTURE.md`, and `.agents/skills/api-development/SKILL.md`.
3. Define Zod validation schemas under `lib/validations/`.
4. Implement business logic inside `services/`.
5. Create `app/api/<resource>/route.ts` with proper HTTP methods, typed responses, status codes, authentication/authorization, and safe error handling.
6. Verify no server-only secrets use `NEXT_PUBLIC_`.
7. Run `npm run check`, `npm run build`, and relevant tests.
