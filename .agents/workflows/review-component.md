---
description: Review a reusable component for TypeScript safety, Tailwind compliance, accessibility, and design consistency.
---

# Review Component Workflow

1. Read `AGENTS.md` and `docs/COMPONENTS.md`.
2. Inspect the component for:
   - Single responsibility and clean TypeScript props (no `any`).
   - Proper Server vs. Client directive usage.
   - Zero arbitrary Tailwind values, arbitrary variants, inline `style={{}}`, or hardcoded hex colors.
   - Proper `cva` variants and `cn()` class merging.
   - Semantic HTML, keyboard accessibility, focus-visible styling, and no nested interactive elements.
3. Run `npm run check:design`, `npm run typecheck`, and `npm run lint`.
4. Report exact findings with file paths and line numbers, and apply fixes only when requested or within task scope.
