---
name: component-development
description: Build reusable, typed, accessible React UI components for Vidhyan Cosmic Powers. Use when creating or extending components in components/ui, components/layout, or components/icons.
---

# Component Development

## Purpose

Ensure every shared component is single-responsibility, strictly typed, accessible, and consistent with the project design system.

## When to Use

- Creating or refactoring a reusable UI, layout, icon, or pattern component.
- Introducing component variants with `class-variance-authority`.

## Required Reference Documents

- `AGENTS.md`
- `docs/COMPONENTS.md`
- `docs/DESIGN.md`

## Step-by-Step Workflow

1. Check `docs/COMPONENTS.md` and `components/` for an existing component to reuse or extend.
2. Define explicit TypeScript props extending native HTML or Radix primitive props where appropriate.
3. Use `cva` for multi-variant styling and `cn()` for class merging.
4. Ensure semantic HTML, keyboard focus states, and ARIA attributes.
5. Update `docs/COMPONENTS.md` with the component's purpose and variants.
6. Run `npm run check`.

## Mandatory Constraints

- No `any` types.
- No nested `<button>` inside `<a>` or `<a>` inside `<button>`.
- Navigation actions use `<Link>` (or `<Button asChild><Link .../></Button>`).

## Validation Checklist

- [ ] Component has a single, clear responsibility.
- [ ] Zero arbitrary Tailwind values or inline visual styles.
- [ ] Focus-visible styling and disabled/loading states handled cleanly.
- [ ] `docs/COMPONENTS.md` updated.

## Expected Output

Typed, reusable, accessible component passing `npm run check`.

## Prohibited Practices

- Installing a heavy prebuilt UI library for simple elements.
- Creating monolithic components with dozens of unrelated props.
- Copying generic shadcn/ui styles verbatim.
