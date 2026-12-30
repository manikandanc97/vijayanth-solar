---
name: animation-design
description: Implement lightweight, purposeful CSS transitions and reduced-motion-safe interactions. Use when adding hover states, accordions, navigation menus, or transitions.
---

# Animation Design

## Purpose

Deliver subtle, premium interactions that reinforce clarity without hurting performance or stability.

## When to Use

- Adding transitions for buttons, links, navigation menus, dialogs, or accordions.
- Reviewing motion performance and `prefers-reduced-motion` support.

## Required Reference Documents

- `AGENTS.md`
- `docs/DESIGN.md`
- `styles/patterns.css`

## Step-by-Step Workflow

1. Default to CSS transitions (`transition-colors`, `transition-transform`, `transition-opacity`, `duration-200`).
2. Animate GPU-friendly properties (`transform`, `opacity`) rather than layout properties (`width`, `height`, `top`, `left`).
3. Verify `styles/patterns.css` honors `prefers-reduced-motion: reduce`.
4. Only propose installing Motion if an approved interaction genuinely cannot be implemented with CSS transitions.

## Mandatory Constraints

- Do not install multiple animation libraries.
- Never cause cumulative layout shift (CLS) with animations.

## Validation Checklist

- [ ] Transitions are subtle, snappy, and purposeful.
- [ ] Reduced-motion preference disables non-essential motion.
- [ ] Zero layout shift during expand/collapse or hover.

## Expected Output

Lightweight, accessible interactions using CSS transitions by default.

## Prohibited Practices

- Heavy entrance animations on every element.
- Installing Motion or GSAP without approved justification.
- Blocking interaction until an animation completes.
