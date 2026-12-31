---
trigger: always_on
description: Core repository standards, current phase boundary, and truthfulness requirements for Vidhyan Cosmic Powers.
---

# Project Standards

- Read `AGENTS.md` and the relevant `docs/*.md` file before implementing changes.
- Stay in the approved phase scope (currently **Phase 2 — Step 03: Database Schema, Migrations & RLS**; do not seed content, create admin users, apply remote migrations, build CRUD APIs, or build admin UI until approved).
- Follow `docs/BACKEND.md` and `docs/DATABASE.md` for all backend, database, auth, API, RLS, migration, and media upload work. Admin CMS manages website content and records only (no layout builder, theme editor, or drag-and-drop page builder).
- Use `npm` as the sole package manager; never switch lockfiles or blindly upgrade installed packages.
- Preserve existing Next.js 16 configuration (`cacheComponents`, `partialPrefetching`, `turbopack`) and React 19 conventions.
- Do not invent unverified company data (phone numbers, WhatsApp numbers, email addresses, project capacities, production domains, or reviews). Mark placeholders explicitly.
- Keep diffs minimal and follow the order in `docs/IMPLEMENTATION-PLAN.md`.
