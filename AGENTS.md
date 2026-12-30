<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Vijayanth Solar — Vidhyan Cosmic Powers (Agent Instructions)

This is the **canonical, portable instruction entry point** for all coding agents working in this repository. Before implementing any feature, read this file and the relevant document in `docs/`.

## Project Context & Current Phase

- **Client / Brand:** Vidhyan Cosmic Powers (repository: `vijayanth-solar`)
- **Current Phase:** **Phase 1 — Static Corporate Website** (typed local content, no live database or Supabase credentials required).
- **Future Phases:** Phase 2 (Next.js Route Handlers + Supabase PostgreSQL/Storage/Auth), Phase 3 (Admin CMS). Do not add Supabase dependencies, APIs, or admin routes during Phase 1.
- **Approved Design Source:** Finalized Google Stitch project `13321528990238563396` (`https://stitch.google.com/projects/13321528990238563396`). See `docs/STITCH-REFERENCE.md` for canonical screen IDs, MCP access status, and token comparisons. Never replace approved layouts with generic templates.

## Technology Stack (Retain Installed Versions)

- **Framework:** Next.js `16.5.3` (App Router, `cacheComponents: true`, `partialPrefetching: true`, Turbopack)
- **UI Runtime:** React `19.3.1`
- **Language:** TypeScript `^5` (`strict: true`, path alias `@/*` → `./*`)
- **Styling:** Tailwind CSS `4.3.3` via `@tailwindcss/turbopack` (CSS-first `@theme` in `app/globals.css`)
- **UI Primitives:** `clsx`, `tailwind-merge` (extended in `lib/utils/cn.ts`), `class-variance-authority`, `lucide-react`, selective Radix UI primitives
- **Forms & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Tooling & QA:** ESLint `10`, Prettier + `prettier-plugin-tailwindcss`, Playwright, `@axe-core/playwright`, `scripts/check-design-rules.mjs`
- **Package Manager:** `npm` (`package-lock.json`)

## Non-Negotiable Architecture & Coding Rules

1. **Next.js App Router:** Server Components by default. Add `"use client"` only for state, browser APIs, event handlers, or interactive Radix primitives. Never set `output: "export"`. Read data through `services/content.service.ts`.
2. **Strict Tailwind CSS:** **No arbitrary values** (`bg-[#174D35]`, `text-[48px]`, `w-[1280px]`, `mt-[23px]`, `z-[9999]`), **no arbitrary variants** (`[&>*]:...`, `data-[...]:...`), **no inline `style={{}}`**, **no hardcoded hex colors in components**, **no dynamic class string concatenation**. Use standard utilities or named tokens from `app/globals.css`.
3. **Design System:** Preserve Cream (`#F8F4E8`), Muted (`#EFE9D8`), Forest Green (`#174D35`), Dark Green (`#17392A`), Coral (`#FF7867`), Accessible Coral (`#B53D2F` — 5.20:1 vs Cream), Heading Accent (`#B94E40`), Manrope (headings), and Inter (body/UI). See `docs/DESIGN.md`.
4. **Components & Icons:** Reuse components in `components/layout/`, `components/ui/`, `components/icons/`, and `components/patterns/`. **Permanent Button Icon Standard:** Every actionable button must include a meaningful, purpose-matched icon (`18–20px` via `h-4.5 w-4.5` / `h-5 w-5`, `8–12px` gap via `gap-2` / `gap-2.5` / `gap-3`, inheriting `currentColor`). Never repeat the same arrow icon on every button. Use `SignatureArrowIcon` only for directional actions; use `SolarPanelIcon`, `WindTurbineIcon`, `PowerEnergyIcon`, and `TransmissionTowerIcon` for corresponding energy actions; preserve `WhatsAppIcon` and recognizable social/communication brand icons; use `lucide-react` utility icons where contextually appropriate. No emojis, random icons, or mixed styles. Coral buttons use Forest Green (`#174D35`) text and icons; loading states replace the action icon with a spinner; icon-only buttons require `aria-label`. Never nest buttons inside links or links inside buttons.
5. **Responsive & Accessibility:** Mobile-first Tailwind. Verify 320px, 390px, 768px, 1024px, 1280px, 1440px, and 1920px. Target WCAG 2.2 AA, 44px touch targets (`min-h-touch`), visible focus states, semantic HTML, and reduced-motion support.
6. **SEO, Security & Truthfulness:** Never invent company contact details, WhatsApp numbers, capacities, domains, or fake structured data. Never prefix server secrets with `NEXT_PUBLIC_`. Keep staging `allowIndexing` disabled until launch.
7. **Workspace Customizations:** Antigravity-specific rules, skills, and workflows live in `.agents/rules/`, `.agents/skills/`, and `.agents/workflows/`. External coding agents should rely on this `AGENTS.md` and `docs/`.

## Canonical Documentation

- `docs/DESIGN.md` — Color, typography, spacing, icons, patterns, Tailwind restrictions
- `docs/ANIMATION.md` — Verified Sunex reference audit, GSAP + ScrollTrigger + SplitText + Lenis motion system, presets, and reusable animation components
- `docs/STITCH-REFERENCE.md` — Google Stitch project URL, canonical screen IDs, MCP status, token comparison, and retrieval workflow
- `docs/ARCHITECTURE.md` — Next.js, static content boundary, future API/Supabase/security
- `docs/COMPONENTS.md` — Reusable component inventory and variants
- `docs/DESIGN-QA.md` — Viewports, visual/a11y checklists, missing assets, contrast note
- `docs/IMPLEMENTATION-PLAN.md` — Approved build order (19 steps)

## Permanent Motion Standard

Use `SectionHeading` for public-page titles and editorial H2s. Wrap custom editorial H1/H2 markup in `RevealText` to use `MOTION_PRESETS.textReveal.heading`. Give each heading one entrance and animate supporting content in separate wrappers. Keep counters, card titles, and utility headings on their existing effects.

All public-facing pages and components must reuse the centralized motion system in `lib/animations/presets.ts` and `components/animations/` (`AnimationProvider`, `SmoothScroll`, `RevealText`, `RevealImage`, `FadeIn`, `StaggerReveal`, `CountUp`, `ParallaxMedia`, `ParallaxHoverImage`, `FooterScrollReveal`). Do not duplicate GSAP/ScrollTrigger logic or hardcode easing overrides inside individual sections, do not introduce competing animation libraries, keep `GlobalLoader` exit synced ahead of hero entrances (`markLoaderReady()` 140ms into the fade without waiting for below-the-fold assets), coalesce `ScrollTrigger.refresh()` in `AnimationProvider`, keep content visible without JavaScript (`gsap.from()`), respect `prefers-reduced-motion`, and preserve native mobile touch scrolling (`syncTouch: false`). For eligible editorial and card images (About, Businesses, Projects, Why Choose Us, Blog, and future content cards), use `ParallaxHoverImage` (fixed `1.06` overscan, ±9px X / ±7px Y clamped opposite-cursor shift via `gsap.quickTo`, fine-pointer only, separate from `RevealImage`); do not add hover zoom, rotation, 3D tilt, shine, mask, color overlay, or border animations to images, and exclude logos, icons, hero backgrounds, and decorative graphics. See `docs/ANIMATION.md`.

## Definition of Done

Before marking any task complete, run `npm run check` (`check:design`, `typecheck`, `lint`, `format:check`) and `npm run build` (plus relevant Playwright checks in `tests/e2e/`). Do not suppress errors or fabricate test results.
