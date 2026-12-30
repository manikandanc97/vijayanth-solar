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
   - `SectionHeading` for public-page H1s and editorial H2s. For custom H1/H2 markup, use `RevealText` with the shared `MOTION_PRESETS.textReveal.heading` preset. It uses Sunex's unmasked split lines, words and characters, `x: 50 → 0`, `opacity: 0 → 1`, `1s` with `0.02s` between characters, `back.out(1.70158)`, and a one-shot `top 90%` trigger.
   - `RevealImage` for editorial/project/about photographs (single-timeline `clip-path` curtain + `scale: 1.04 → 1`).
   - `FadeIn` for supporting copy, badges, CTAs, and form panels (`MOTION_PRESETS.ease.out`).
   - `StaggerReveal` for card grids, feature lists, accordion panels, and FAQ items (`fade-up` or `curtain-up`).
   - `CountUp` for verified numeric metrics (auto-skips non-numeric placeholders).
   - `ParallaxMedia` and `FooterScrollReveal` for desktop hero parallax and curtain-reveal footer scrubbing.
   - `ParallaxHoverImage` for eligible editorial and card photographs (fixed `1.06` overscan, `gsap.quickTo` opposite-cursor shift clamped to ±9px X / ±7px Y, fine-pointer only, disabled for reduced motion, zero zoom/tilt/shine/overlay/border animation). Always place `ParallaxHoverImage` inside `RevealImage` to separate hover and scroll-reveal transforms. For full-panel overlays, add `data-parallax-hover-trigger="true"` to the stationary panel container. Exclude logos, icons, hero backgrounds, and decorative graphics.
2. Import all durations, easings, delays, staggers, and trigger offsets from `lib/animations/presets.ts` (never hardcode `sine.out` or duplicate `ScrollTrigger.refresh()`).
3. Use `gsap.from()` inside scoped `useGSAP({ scope })` contexts so content remains visible if JavaScript fails or is disabled.
4. Coordinate above-the-fold hero/header `immediate` elements with `useLoaderReady()` so `GlobalLoader` begins exiting **before** hero reveals start (never wait on below-the-fold assets).
5. Apply `will-change` selectively only during active animation or desktop-only parallax and clear it on completion.
6. Keep interactive CSS transitions GPU-friendly (`transform`, `opacity`, `colors`) and verify `prefers-reduced-motion: reduce`.
7. Give each editorial heading one entrance. Place supporting effects on sibling content, and keep counters, card titles, and utility headings on their existing motion.

## Mandatory Constraints

- Never duplicate GSAP/ScrollTrigger/SplitText logic inside individual sections.
- Never introduce duplicate animation engines (e.g., WOW.js, AOS, Animate.css, jQuery).
- Never use static inline `style={{}}` attributes for animation states.
- Never trigger overlapping `ScrollTrigger.refresh()` calls outside `AnimationProvider`.
- Always preserve native mobile touch scrolling (`syncTouch: false`).
- Always preserve two-tone heading spans and responsive wrapping in `RevealText`.
- Return the heading tween from `onSplit` so `autoSplit` can retain progress when fonts or widths change.
- Always revert `SplitText` DOM wrappers after one-shot completion or unmount.
- Never cause cumulative layout shift (CLS).
- Never add image hover zoom, rotation, 3D tilt, shine sweeps, masks, color overlays, or border animations; always reuse `ParallaxHoverImage` for eligible content photographs.

## Validation Checklist

- [ ] Animations reuse `components/animations/` and `lib/animations/presets.ts`.
- [ ] All reveals play once per page visit (`once: true`).
- [ ] Content remains visible with JavaScript disabled or `prefers-reduced-motion: reduce`.
- [ ] Route changes refresh `ScrollTrigger` cleanly without duplicate animations.
- [ ] Sticky header, anchor offset, dropdowns, accordion, and forms remain fully functional.
- [ ] Zero console errors at `1440px`, `768px`, and `390px`.
