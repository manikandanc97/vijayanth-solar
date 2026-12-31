---
name: code-review
description: Review implemented features and components against all Vidhyan Cosmic Powers engineering, Tailwind, accessibility, security, and performance rules.
---

# Code Review

## Purpose

Catch rule violations, regressions, duplication, and quality issues before marking any task done.

## When to Use

- After completing a section, page, or shared component.
- Before committing or opening a pull request.

## Required Reference Documents

- `AGENTS.md`
- `docs/DESIGN.md`
- `docs/ADMIN-DESIGN.md` (for `/admin` CMS reviews)
- `docs/ARCHITECTURE.md`
- `docs/COMPONENTS.md`

## Step-by-Step Workflow

1. Run `npm run check` (`check:design`, `typecheck`, `lint`, `format:check`).
2. Inspect changed files for:
   - Unnecessary `"use client"` directives.
   - Duplicated UI that should reuse `components/`.
   - Hardcoded company data or unverified claims.
   - Accessibility issues (missing labels, focus states, nested interactive tags).
   - Security issues (unvalidated input, exposed secrets, `dangerouslySetInnerHTML`).
3. Verify `npm run build` passes cleanly.
4. Report concrete findings with file paths and line numbers.

## Mandatory Constraints

- Report actual defects honestly; never rubber-stamp failing checks.

## Validation Checklist

- [ ] Zero TypeScript, ESLint, Prettier, or `check:design` errors.
- [ ] Server/Client boundaries are minimal.
- [ ] Reusable components and design tokens used consistently.
- [ ] Button Icon Standard verified (every actionable button has a purpose-matched `18–20px` icon, `8–12px` gap, no repeated default arrows, loading replaces icon with spinner, icon-only buttons have `aria-label`).
- [ ] No placeholder data presented as verified client fact.

## Expected Output

Concise review summary with pass/fail status, exact issues found, and recommended fixes.

## Prohibited Practices

- Suppressing ESLint/TS warnings to force a pass.
- Approving code without running the actual validation commands.
