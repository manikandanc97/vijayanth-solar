---
name: responsive-design
description: Build intentional mobile-first responsive layouts across mobile, tablet, and desktop breakpoints. Use when implementing or debugging responsive behavior and overflow issues.
---

# Responsive Design

## Purpose

Deliver intentional, overflow-free layouts at every approved viewport without simply shrinking desktop designs onto mobile.

## When to Use

- Building any page, header, navigation, accordion, grid, or footer.
- Fixing horizontal overflow, text wrapping, or image cropping issues.

## Required Reference Documents

- `AGENTS.md`
- `docs/DESIGN.md`
- `docs/DESIGN-QA.md`

## Step-by-Step Workflow

1. Build the mobile layout (`320px`–`390px`) first using unprefixed Tailwind utilities.
2. Layer tablet (`md:`) and desktop (`lg:`, `xl:`) refinements progressively.
3. Use `Container` (`max-w-site`, `px-gutter`) for aligned content widths.
4. Ensure responsive images maintain natural aspect ratios via `ResponsiveImage`.
5. Verify no horizontal overflow at `320px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, and `1920px`.

## Mandatory Constraints

- Business accordion uses horizontal behavior on desktop and vertical behavior on mobile.
- Mobile touch targets must be at least 44px (`min-h-touch`).
- Prefer one responsive component over duplicated desktop/mobile markup.

## Validation Checklist

- [ ] No horizontal scrollbar at any tested viewport.
- [ ] Headings and descriptions wrap naturally without awkward truncation.
- [ ] Spacing transitions smoothly (`py-section`, `gap-section`, `gap-card`).

## Expected Output

Responsive mobile-first layout verified across breakpoints.

## Prohibited Practices

- Fixed desktop pixel widths or overflow-hidden hacks that clip interactive content.
- Unnecessarily duplicating entire component trees for desktop vs. mobile.
