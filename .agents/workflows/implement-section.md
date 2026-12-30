---
description: Implement an approved Google Stitch section following all Vidhyan Cosmic Powers project standards and validation gates.
---

# Implement Section Workflow

1. Read `AGENTS.md`.
2. Read `docs/DESIGN.md`.
3. Identify the approved Google Stitch design reference for this section. If unavailable, report the missing reference before inventing a layout.
4. Inspect existing reusable components in `components/` and `docs/COMPONENTS.md`.
5. Identify required named design tokens in `app/globals.css`.
6. Implement the section using Server Components by default (isolating interactivity into minimal `"use client"` leaf components) and typed content via `services/content.service.ts`.
7. Verify intentional desktop, tablet, and mobile responsive behavior (`320px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`).
8. Run design rule validation: `npm run check:design`.
9. Run lint, type checking, and formatting check: `npm run lint`, `npm run typecheck`, `npm run format:check`.
10. Run relevant tests (`npm run test:e2e` when browser dependencies are available) and `npm run build`.
11. Compare rendered output against the approved Stitch design reference (or report if reference/browser is unavailable).
12. Report actual changes made, commands executed, pass/fail results, and any remaining issues.

Do not mark the section completed until its applicable validation checks pass.
