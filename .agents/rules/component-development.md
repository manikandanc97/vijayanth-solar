---
trigger: always_on
description: Standards for building reusable, typed, single-responsibility UI components.
---

# Component Development

- Reuse existing primitives in `components/layout/`, `components/ui/`, `components/icons/`, and `components/patterns/` before creating new ones.
- Keep components single-responsibility with typed TypeScript props (no `any`).
- Use `class-variance-authority` (`cva`) for multi-variant primitives.
- Prefer native HTML elements over heavy abstractions. Never nest `<button>` inside `<a>` or `<a>` inside `<button>`.
- For navigation links styled like buttons, use `<Button asChild><Link href="...">...</Link></Button>`.
- Do not create generic shadcn/ui clones or oversized catch-all components.
- Update `docs/COMPONENTS.md` whenever adding or modifying shared components.
