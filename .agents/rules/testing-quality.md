---
trigger: always_on
description: Mandatory quality gates, formatting, linting, type checking, and Playwright verification rules.
---

# Testing & Quality

- Before completing any implementation task, run:
  - `npm run check` (runs `check:design`, `typecheck`, `lint`, `format:check`)
  - `npm run build`
  - Relevant Playwright E2E tests via `npm run test:e2e` when browser dependencies are available.
- Never disable ESLint rules, TypeScript strictness, or Next.js build checks to hide errors.
- Never fabricate test results, screenshots, or visual QA comparisons. If an environment blocker prevents a check (e.g. missing Playwright browser binaries or missing Stitch screenshots), report the exact blocker.
