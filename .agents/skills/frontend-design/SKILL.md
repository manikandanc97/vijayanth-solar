---
name: frontend-design
description: Implement approved Google Stitch designs accurately for Vidhyan Cosmic Powers without generic replacement layouts. Use when building or updating any page or homepage section.
---

# Frontend Design (Stitch Implementation)

## Purpose

Translate approved Google Stitch references into faithful, responsive, production-grade Next.js sections while preserving Vidhyan Cosmic Powers' visual identity.

## When to Use

- Implementing a homepage section or inner page from an approved Stitch design.
- Refining visual layout, spacing, typography, or imagery to match the design reference.

## Required Reference Documents

- `AGENTS.md`
- `docs/DESIGN.md`
- `docs/STITCH-REFERENCE.md`
- `docs/DESIGN-QA.md`
- `docs/COMPONENTS.md`

## Step-by-Step Workflow

1. Read `docs/STITCH-REFERENCE.md` and inspect the actual approved Stitch reference (project `13321528990238563396`, screens `node_3455428337903841302` Desktop / `node_11470006088512614007` Mobile). If unavailable or if `download_file` fails, record the gap and do not invent a replacement design.
2. Identify matching tokens in `app/globals.css` and reusable components in `components/`.
3. Plan semantic HTML landmarks, heading hierarchy, and Server vs. Client boundaries.
4. Implement desktop, tablet, and mobile layouts mobile-first using named Tailwind utilities.
5. Verify visual alignment, spacing, typography, imagery, and interactive states.
6. Run `npm run check` and `npm run build`.

## Mandatory Constraints

- Zero arbitrary Tailwind values, arbitrary variants, inline `style={{}}`, or hardcoded hex colors.
- Use Manrope (`font-display`) and Inter (`font-sans`).
- Keep content separated in `content/` and accessed via `services/content.service.ts`.
- Follow the **Permanent Button Icon Standard** (`docs/DESIGN.md`): every actionable button has a meaningful, purpose-matched `18–20px` icon (`8–12px` gap, `currentColor`); reuse approved custom renewable energy icons and preserve recognizable communication/social icons; never reuse the same arrow for every button.

## Validation Checklist

- [ ] Matches approved Stitch composition, colors, typography, and spacing.
- [ ] Uses `Container`, `Section`, `SectionHeading`, and shared primitives.
- [ ] Every actionable button complies with the Permanent Button Icon Standard (purpose-matched `18–20px` icon, `8–12px` gap, `currentColor`, coral buttons use Forest Green `#174D35` text & icons).
- [ ] Works cleanly at 320px, 390px, 768px, 1024px, 1280px, 1440px, and 1920px.
- [ ] `npm run check` and `npm run build` pass.

## Expected Output

Production-ready React/Next.js section matching the approved design, with a concise summary of changed files and verification results.

## Prohibited Practices

- Generating generic template designs or claiming to have viewed unavailable Stitch assets.
- Reintroducing the removed Management and Leadership homepage section.
- Hardcoding unverified company data or using emojis as UI icons.
