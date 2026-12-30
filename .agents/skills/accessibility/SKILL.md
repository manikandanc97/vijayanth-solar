---
name: accessibility
description: Audit and implement WCAG 2.2 AA accessibility for Vidhyan Cosmic Powers. Use when building interactive controls, forms, navigation, modals, or running axe-core checks.
---

# Accessibility

## Purpose

Ensure every page and component is usable with keyboards, screen readers, and assistive technologies following WCAG 2.2 AA.

## When to Use

- Building navigation, dialogs, accordions, forms, buttons, and media.
- Running or reviewing `@axe-core/playwright` accessibility checks.

## Required Reference Documents

- `AGENTS.md`
- `docs/DESIGN-QA.md`
- `docs/DESIGN.md`

## Step-by-Step Workflow

1. Use semantic HTML landmarks (`header`, `nav`, `main`, `section`, `footer`) and proper heading order (single `<h1>`).
2. Ensure all interactive elements are keyboard reachable with visible `:focus-visible` outlines.
3. Provide explicit `<label>` elements for form fields, `aria-label` for icon-only buttons, and `alt` text for meaningful images.
4. Check text contrast (≥ 4.5:1 normal text, ≥ 3:1 large text). Flag the approved `#FF7867` + `#F8F4E8` (2.35:1) contrast gap when used for button text.
5. Verify mobile touch targets are ≥ 44px (`min-h-touch`).
6. Run `@axe-core/playwright` tests when available.

## Mandatory Constraints

- Never claim accessibility compliance for a known failing contrast combination.
- Never silently change approved visual brand colors without reporting the difference.

## Validation Checklist

- [ ] Skip-to-content link works on keyboard Tab.
- [ ] Zero missing form labels or unnamed icon buttons.
- [ ] No keyboard traps in dialogs, menus, or accordions.
- [ ] Known contrast exceptions documented.

## Expected Output

Accessible markup and honest reporting of automated/manual check results.

## Prohibited Practices

- Using `div` or `span` with `onClick` instead of `<button>` or `<a>`.
- Removing focus outlines without an accessible replacement.
- Suppressing axe-core violations without fixing root causes.
