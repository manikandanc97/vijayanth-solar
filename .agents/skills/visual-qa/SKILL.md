---
name: visual-qa
description: Perform browser-based visual, responsive, overflow, and interaction QA comparing rendered pages against approved Google Stitch designs.
---

# Visual QA

## Purpose

Verify that rendered sections match approved Google Stitch designs across desktop, tablet, and mobile viewports.

## When to Use

- After implementing or modifying any homepage section or inner page.
- During the Homepage Visual Consistency Audit and Final Static Website QA.

## Required Reference Documents

- `AGENTS.md`
- `docs/DESIGN.md`
- `docs/STITCH-REFERENCE.md`
- `docs/DESIGN-QA.md`

## Step-by-Step Workflow

1. Confirm the approved Stitch reference (see `docs/STITCH-REFERENCE.md`, project `13321528990238563396`) and browser environment (Playwright / Chrome DevTools) are available. If either is missing or inaccessible, report the exact blocker without fabricating results.
2. Start or connect to the app server (`http://localhost:3000`).
3. Inspect screenshots at:
   - Mobile: `320px`, `390px` (design reference)
   - Tablet: `768px`
   - Desktop: `1024px`, `1280px`, `1440px` (design reference), `1920px`
4. Compare typography (Manrope/Inter), colors, spacing, border radii, icon style, and alignment against the reference.
5. Verify zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
6. Exercise interactive states (navigation menu, accordion, form validation, WhatsApp link generation).

## Mandatory Constraints

- Never fabricate visual comparisons or pass results if the reference design or browser is unavailable.

## Validation Checklist

- [ ] Screenshots captured/inspected for desktop, tablet, and mobile.
- [ ] Zero horizontal overflow across all 7 target viewports.
- [ ] Typography, palette, and spacing match `docs/DESIGN.md`.
- [ ] Interactive controls respond cleanly with visible focus states.

## Expected Output

Fact-based QA report listing viewports checked, discrepancies found, and any blockers.

## Prohibited Practices

- Claiming visual parity with Stitch designs that were not actually inspected.
- Ignoring mobile overflow or broken responsive wrapping.
