---
trigger: always_on
description: Core repository standards, current phase boundary, and truthfulness requirements for Vidhyan Cosmic Powers.
---

# Project Standards

- Read `AGENTS.md` and the relevant `docs/*.md` file before implementing changes.
- Stay in **Phase 1 (Static Corporate Website)**. Do not add Supabase packages, live database credentials, admin routes, or placeholder production APIs.
- Use `npm` as the sole package manager; never switch lockfiles or blindly upgrade installed packages.
- Preserve existing Next.js 16 configuration (`cacheComponents`, `partialPrefetching`, `turbopack`) and React 19 conventions.
- Do not invent unverified company data (phone numbers, WhatsApp numbers, email addresses, project capacities, production domains, or reviews). Mark placeholders explicitly.
- Keep diffs minimal and follow the order in `docs/IMPLEMENTATION-PLAN.md`.
