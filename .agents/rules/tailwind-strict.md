---
trigger: always_on
description: Mandatory strict Tailwind CSS v4 restrictions banning arbitrary values, arbitrary variants, and inline visual styles.
---

# Strict Tailwind CSS Rules

- **Prohibited** in application components (`app/`, `components/`):
  - Arbitrary values: `bg-[#174D35]`, `text-[48px]`, `w-[1280px]`, `h-[500px]`, `mt-[23px]`, `rounded-[12px]`, `grid-cols-[1fr_2fr]`, `max-w-[1200px]`, `z-[9999]`, `bg-[url(...)]`.
  - Arbitrary variants: `[&>*]:...`, `[&[data-state=open]>svg]:...`, `data-[disabled]:...`.
  - Hardcoded hex colors in TSX/TS component files.
  - Inline `style={{ ... }}` objects for visual styling.
  - Dynamic Tailwind class concatenation (e.g. `bg-${color}`).
- Use standard Tailwind utilities or named theme tokens configured in `app/globals.css` (`bg-cream`, `bg-forest`, `bg-dark`, `bg-coral`, `bg-coral-accessible`, `text-heading-1`, `max-w-site`, `h-header`, `h-button`, `py-section`, `px-gutter`, `rounded-card`).
- Always compose classes with `cn()` from `@/lib/utils/cn`.
- Legitimate exceptions (SVG geometry attributes, central `app/globals.css` / `styles/patterns.css`) are documented in `docs/DESIGN.md`.
- Run `npm run check:design` to verify compliance.
