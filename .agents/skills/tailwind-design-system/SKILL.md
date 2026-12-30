---
name: tailwind-design-system
description: Enforce strict Tailwind CSS v4 tokens and prohibit arbitrary values, arbitrary variants, and inline visual styling. Use whenever writing or reviewing CSS or component classNames.
---

# Tailwind Design System

## Purpose

Keep styling unified through Tailwind CSS v4 CSS-first tokens in `app/globals.css` with zero arbitrary styling.

## When to Use

- Adding or modifying Tailwind classes in `app/` or `components/`.
- Defining new color, typography, spacing, radius, or shadow tokens.
- Resolving violations reported by `npm run check:design`.

## Required Reference Documents

- `AGENTS.md`
- `docs/DESIGN.md`
- `app/globals.css`
- `styles/patterns.css`

## Step-by-Step Workflow

1. Search `app/globals.css` for an existing named token before inventing a new one.
2. Compose conditional classes using `cn()` from `@/lib/utils/cn`.
3. If a custom value is genuinely needed across the system, register it in `@theme` or as an `@utility` in `app/globals.css` and update `lib/utils/cn.ts` if `tailwind-merge` needs to recognize it.
4. Run `npm run check:design` to verify zero violations.

## Mandatory Constraints

- Zero arbitrary values (`bg-[#...]`, `text-[48px]`, `w-[1280px]`, `mt-[23px]`, `z-[9999]`).
- Zero arbitrary variants (`[&>*]:...`, `data-[...]:...`).
- Zero inline `style={{}}` objects for visual styling.
- Zero dynamic Tailwind class string concatenation.

## Validation Checklist

- [ ] All custom classes correspond to actual tokens in `app/globals.css`.
- [ ] No hardcoded hex colors in TSX/TS files.
- [ ] `npm run check:design` exits with code 0.

## Expected Output

Clean, token-driven Tailwind CSS classes passing `scripts/check-design-rules.mjs`.

## Prohibited Practices

- Mixing Tailwind v3 `tailwind.config.js` syntax with Tailwind v4 CSS-first `@theme`.
- Creating one-off CSS classes solely to hide arbitrary pixel values.
- Using CSS-in-JS libraries.
