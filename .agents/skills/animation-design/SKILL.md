---
name: animation-design
description: Implement Sunex-inspired GSAP scroll animations, Lenis smooth scrolling, lightweight CSS hover transitions, and reduced-motion-safe interactions. Use when building or updating any public-facing page, section, heading, image, card grid, counter, navigation menu, or interactive control.
---

# Animation Design

## Purpose

Deliver a cohesive, premium motion language across Vidhyan Cosmic Powers matching the verified Sunex reference while preserving Server Components, WCAG 2.2 AA accessibility, and zero layout shift.

## When to Use

- Building or updating any public-facing page or section.
- Adding scroll reveals for headings, images, card grids, or verified numeric metrics.
- Adding CSS hover/focus transitions for buttons, links, navigation menus, dialogs, or accordions.
- Auditing `prefers-reduced-motion` support and ScrollTrigger cleanup.

## Required Reference Documents

- `AGENTS.md`
- `docs/ANIMATION.md`
- `docs/DESIGN.md`
- `lib/animations/presets.ts`

## Approved Stack

- **Scroll & Entrance Animations:** `gsap` (`ScrollTrigger`, `SplitText`), `@gsap/react` (`useGSAP`)
- **Smooth Wheel Scrolling:** `lenis` synchronized to GSAP's single ticker loop (`autoRaf: false`, `syncTouch: false`)
- **Micro-interactions & Hovers:** Lightweight CSS transitions (`transition-colors`, `transition-transform`, `transition-opacity`, `duration-200` / `250ms`)

## Step-by-Step Workflow

1. Reuse centralized primitives from `components/animations/`:
   - `RevealText` for headings (wired automatically inside `SectionHeading`).
   - `RevealImage` for editorial/project/about photographs.
   - `FadeIn` for supporting copy, badges, CTAs, and form panels.
   - `StaggerReveal` for card grids, feature lists, contact rows, and footer columns.
   - `CountUp` for verified numeric metrics (auto-skips non-numeric placeholders).
2. Import all durations, easings, delays, staggers, and trigger offsets from `lib/animations/presets.ts`.
3. Use `gsap.from()` inside scoped `useGSAP({ scope })` contexts so content remains visible if JavaScript fails or is disabled.
4. Use `immediate` on above-the-fold hero elements to protect LCP and avoid hidden initial paint.
5. Keep interactive CSS transitions GPU-friendly (`transform`, `opacity`, `colors`) and verify `prefers-reduced-motion: reduce`.

## Mandatory Constraints

- Never duplicate GSAP/ScrollTrigger/SplitText logic inside individual sections.
- Never introduce duplicate animation engines (e.g., WOW.js, AOS, Animate.css, jQuery).
- Never use static inline `style={{}}` attributes for animation states.
- Always preserve native mobile touch scrolling (`syncTouch: false`).
- Always preserve two-tone heading spans and responsive wrapping in `RevealText`.
- Always revert `SplitText` DOM wrappers after one-shot completion or unmount.
- Never cause cumulative layout shift (CLS).

## Validation Checklist

- [ ] Animations reuse `components/animations/` and `lib/animations/presets.ts`.
- [ ] All reveals play once per page visit (`once: true`).
- [ ] Content remains visible with JavaScript disabled or `prefers-reduced-motion: reduce`.
- [ ] Route changes refresh `ScrollTrigger` cleanly without duplicate animations.
- [ ] Sticky header, anchor offset, dropdowns, accordion, and forms remain fully functional.
- [ ] Zero console errors at `1440px`, `768px`, and `390px`.
