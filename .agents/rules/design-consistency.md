---
trigger: always_on
description: Visual identity, brand colors, typography hierarchy, headings, and icon consistency rules.
---

# Design Consistency

- Follow `docs/DESIGN.md` as the single source of truth.
- Palette: Cream `#F8F4E8`, Muted `#EFE9D8`, Forest `#174D35`, Dark `#17392A`, Coral `#FF7867`, Accessible Coral `#B53D2F` (5.20:1 contrast vs Cream), Heading Accent `#B94E40`.
- Fonts: `Manrope` (`font-display`) for headings, `Inter` (`font-sans`) for body, navigation, labels, and buttons.
- Two-tone headings via `SectionHeading`: apply accent color directly to text with no underlines, highlight backgrounds, marker strokes, or gradient text.
- Eyebrows: uppercase `text-eyebrow` with a coral dot indicator and no pill wrapper.
- Use `SignatureArrowIcon` only where a diagonal CTA arrow belongs. Use `WindTurbineIcon` for wind energy, never generic airflow lines. Do not use emojis as UI icons.
- Full-width outer sections must have zero border radius (`rounded-none`) and zero external gaps.
- Reuse the centralized motion system (`lib/animations/presets.ts`, `components/animations/`) on all public-facing pages and sections — never duplicate GSAP/ScrollTrigger logic inline. See `docs/ANIMATION.md`.
- Use `SectionHeading` for public-page titles and editorial H2s. Use `RevealText` for custom editorial H1/H2 markup. The shared `textReveal.heading` preset plays once per visit. Give supporting content its own wrappers and keep counters, card titles, and utility headings on their existing effects.
