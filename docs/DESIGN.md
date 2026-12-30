# Design System — Vidhyan Cosmic Powers (Vijayanth Solar)

Canonical visual design system for the renewable energy corporate website. Implemented via Tailwind CSS v4 CSS-first `@theme` in `app/globals.css` and semantic background utilities in `styles/patterns.css`.

## 1. Brand Color Tokens

| Token                  | Hex       | Tailwind Utility                  | Contrast Note                                           |
| :--------------------- | :-------- | :-------------------------------- | :------------------------------------------------------ |
| Cream                  | `#F8F4E8` | `bg-cream`, `text-cream`          | Primary page background                                 |
| Muted Surface          | `#EFE9D8` | `bg-muted`                        | Secondary alternating section background                |
| Forest Green           | `#174D35` | `bg-forest`, `text-forest`        | `8.88:1` vs Cream (AAA)                                 |
| Dark Green             | `#17392A` | `bg-dark`, `text-dark`            | `11.54:1` vs Cream (AAA)                                |
| Coral                  | `#FF7867` | `bg-coral`, `text-coral`          | `3.78:1` vs Forest (`#174D35`); `4.91:1` vs Dark        |
| Coral Foreground       | `#174D35` | `text-coral-foreground`           | Alias of `forest`; `3.78:1` vs Coral, `3.17:1` vs Hover |
| Coral Hover            | `#F26655` | `hover:bg-coral-hover`            | `3.17:1` vs Forest (`#174D35`)                          |
| Accessible Coral       | `#B53D2F` | `bg-coral-accessible`             | `5.20:1` vs Cream (**passes AA 4.5:1**)                 |
| Accessible Coral Hover | `#9E3327` | `hover:bg-coral-accessible-hover` | `6.46:1` vs Cream                                       |
| Heading Accent         | `#B94E40` | `text-heading-accent`             | `4.52:1` vs Cream; `4.97:1` vs White                    |
| White                  | `#FFFFFF` | `bg-surface-white`                | Elevated card surface                                   |
| Subtle Border          | `#D9D4C5` | `border-subtle`                   | Dividers, card & input borders                          |
| Forest Hover           | `#113B28` | `hover:bg-forest-hover`           | Hover state for forest controls                         |
| Success                | `#15803D` | `text-success`, `bg-success`      | `4.56:1` vs Cream                                       |
| Error                  | `#B91C1C` | `text-error`, `bg-error`          | `5.88:1` vs Cream                                       |

### Contrast Exception Record

Coral-background buttons use **Coral `#FF7867`** background (hover `#F26655`) with **Forest Green `#174D35`** (`--color-coral-foreground`) text and icons:

- Default state (`#174D35` on `#FF7867`): **`3.78:1`** (passes WCAG 2.2 AA for UI components and large text `3.0:1`, **below `4.5:1` for normal text**).
- Hover state (`#174D35` on `#F26655`): **`3.17:1`** (passes WCAG 2.2 AA for UI components and large text `3.0:1`, **below `4.5:1` for normal text**).

Per canonical brand palette confirmation, `variant="coral"` is the **default** primary CTA variant in `components/ui/button.tsx` (and inherited by `IconButton`). `variant="coral-accessible"` (`#B53D2F` background, `#9E3327` hover, `5.20:1` contrast vs Cream) is retained as a separate optional variant for production accessibility review.

## 2. Typography System

- **Headings:** `Manrope` (`font-display`), loaded via `next/font/google` (`--font-manrope`)
- **Body / UI / Nav / Buttons:** `Inter` (`font-sans`), loaded via `next/font/google` (`--font-inter`)

| Named Utility        | Mobile | Desktop | Weight | Line Height | Tracking           |
| :------------------- | :----- | :------ | :----- | :---------- | :----------------- |
| `text-hero-h1`       | `38px` | `72px`  | `700`  | `1.1`       | `-0.025em`         |
| `text-heading-1`     | `32px` | `48px`  | `600`  | `1.15`      | `-1.2px` desktop   |
| `text-heading-2`     | `28px` | `40px`  | `600`  | `1.18`      | `-1px` desktop     |
| `text-heading-3`     | `24px` | `28px`  | `600`  | `1.25`      | default            |
| `text-card-title`    | `20px` | `24px`  | `600`  | `1.3`       | default            |
| `text-feature-title` | `18px` | `20px`  | `600`  | `1.35`      | default            |
| `text-body`          | `16px` | `16px`  | `400`  | `1.65`      | default            |
| `text-supporting`    | `14px` | `14px`  | `400`  | `1.6`       | default            |
| `text-eyebrow`       | `11px` | `12px`  | `500`  | `1.2`       | `1.2px`, uppercase |
| `text-button`        | `14px` | `14px`  | `600`  | `1`         | default            |

## 3. Spacing & Layout System

- **Container (`Container`):** `max-w-site` (`1280px`), centered, `px-gutter` (`20px` mobile, `32px` tablet/desktop — aligns `80px` from edges at `1440px` viewport).
- **Section (`Section`):** `w-full rounded-none` (zero radius, zero external gaps).
  - `spacing="default"` (`py-section`): `56px` mobile → `72px` tablet → `96px` desktop.
  - `spacing="compact"` (`py-section-compact`): `40px` mobile → `56px` tablet → `64px` desktop.
  - `spacing="lg"` (`py-section-lg`): `64px` mobile → `88px` tablet → `112px` desktop.
- **Content Rhythm:**
  - Eyebrow → Heading: `12px` mobile / `16px` desktop
  - Heading → Description: `16px` mobile / `20px` desktop
  - Intro → Content (`gap-section`): `32px` mobile / `48px` desktop
  - Card gap (`gap-card`): `16px` mobile / `24px` desktop
- **Radii:** `rounded-button` (`8px`), `rounded-input` (`8px`), `rounded-card` (`16px`), `rounded-media` (`20px`).

## 4. Two-Tone Heading & Eyebrow System

Use `SectionHeading` (`components/layout/section-heading.tsx`):

- Primary heading text: `text-forest` (light) or `text-cream` (dark).
- Accent phrase: `text-heading-accent` (`#B94E40`) on light surfaces, `text-coral` (`#FF7867`, `4.91:1` vs Dark) on dark surfaces.
- Direct text color only — **no** underlines, highlight pills, marker strokes, text shadows, or gradients.
- Eyebrow: uppercase `text-eyebrow` with a small circular coral dot (`bg-coral`), no pill background.

## 5. Navigation Active State

Applied consistently across desktop (`components/layout/desktop-navigation.tsx`) and mobile (`components/layout/mobile-navigation.tsx`):

- **Active text:** `text-heading-accent` (`#B94E40`), `font-semibold` (`600`).
- **Inactive text:** `text-forest` (`#174D35`), `font-medium` (`500`).
- **Active underline:** Centered `w-6` (`24px`) wide, `h-0.75` (`3px`) thick `bg-coral` (`#FF7867`) bar with `rounded-full` ends, positioned `top-full mt-1.5` (`6px` gap below the text).
- **Transitions & motion:** Color transition (`transition-colors duration-200`) and centered reveal (`scale-x-0 opacity-0` → `scale-x-100 opacity-100`, `transition-all duration-200 ease-out`). Respects `prefers-reduced-motion`.
- **No layout shift:** Each label reserves `font-semibold` width via an `aria-hidden` inline-grid spacer (`col-start-1 row-start-1`), and the underline is `absolute`.
- **No decorative clutter:** No extra icons, dots, pills, or background highlights on navigation states.

## 6. Buttons & Permanent Button Icon Standard

Standard height `h-button` (`48px`), `rounded-button` (`8px`), `px-6`, `text-button`, icon size `18–20px` (`h-4.5 w-4.5` or `h-5 w-5`), text-to-icon gap `8–12px` (`gap-2.5` default).
Variants: `coral` (default — `#FF7867` bg, `#F26655` hover, `#174D35` `coral-foreground` text/icon), `coral-accessible` (optional AA alternative — `#B53D2F` bg, `#9E3327` hover), `outline`, `outline-light`, `forest`, `light`, `link`, plus `IconButton` for icon-only actions with required `aria-label`.

### Mandatory Button Icon Rules

- **Meaningful icon required:** Every actionable `<Button>` (non-`link`, non-`asChild`) enforces `leadingIcon` or `trailingIcon` at the TypeScript level. `<Button asChild>` links must include a matching icon element (checked by `npm run check:design`). Standard navigation text links and purely decorative elements are exempt.
- **Purpose-matched selection:** Never reuse the same arrow icon for every button.
  - `SignatureArrowIcon`: Directional/navigation CTA actions only.
  - `SolarPanelIcon`, `WindTurbineIcon`, `PowerEnergyIcon`, `TransmissionTowerIcon`: Corresponding renewable energy actions.
  - `WhatsAppIcon` and recognizable communication/social brand icons: Messaging and social actions.
  - `lucide-react` utility icons (e.g. `Mail`, `Send`, `LayoutGrid`, `ArrowUp`): Contextual utility actions.
- **Visual consistency:** `18–20px` icon size, `8–12px` gap, consistent optical weight/alignment, inherit `currentColor`. No emojis, random icons, or mixed visual styles.
- **Semantic colors:** Coral buttons use Forest Green (`#174D35`) text and icons; all other variants preserve their semantic foreground colors.
- **Loading & accessibility:** Loading states (`loading={true}`) replace action icons with a spinning `Loader2` icon. Icon-only buttons (`IconButton` / `size="icon"`) require an explicit `aria-label`.

## 7. Custom Renewable Energy Icon System

Located in `components/icons/`:

- `SignatureArrowIcon`: Northeast-facing diagonal shaft with curved, flared arrowhead and rounded ends. Use **only** where a diagonal CTA arrow belongs.
- `WindTurbineIcon`: Single continuous solid tapered central tower (narrow at top, slightly wider at bottom, no separate horizontal ground/base line), circular central hub anchored at `(12, 9.5)`, and exactly three identical aerodynamic tapered blades evenly spaced at `0°`, `120°`, and `240°` via `WIND_TURBINE_GEOMETRY`. Inherits `currentColor` for UI icons; `GlobalLoader` reuses the exact same geometry with a stationary tower, coral circular hub (`fill-coral`), and only the three-blade rotor spinning around `(12, 9.5)`. Use for wind energy content (never generic airflow lines).
- `SolarPanelIcon`, `PowerEnergyIcon`, `TransmissionTowerIcon`.
- Standard UI utility icons come from `lucide-react`. Do not use emojis as UI icons.

## 8. Background Patterns & Footer Watermark

Centrally defined in `styles/patterns.css` and wrapped by `components/patterns/`:

- `SolarGridPattern` (`variant="dark"`): Subtle photovoltaic cell grid on the Dark Green footer background.
- `SolarGridPattern` (`variant="light"`): Faint grid accent for light sections.
- `FooterWatermark`: Oversized outlined `Manrope` typography (`COSMIC POWERS`), transparent fill, low-opacity cream stroke, overflow-safe responsive sizing.

## 9. Strict Tailwind CSS Restrictions

Prohibited in `app/` and `components/`:

- Arbitrary values (`bg-[#174D35]`, `text-[48px]`, `w-[1280px]`, `mt-[23px]`, `z-[9999]`, `bg-[url(...)]`).
- Arbitrary variants (`[&>*]:...`, `data-[disabled]:...`).
- Hardcoded hex colors in component files.
- Inline `style={{ ... }}` visual style objects.
- Dynamically concatenated Tailwind class names.

Automated enforcement: `npm run check:design` (`scripts/check-design-rules.mjs`).

## 10. Motion & Scroll Animation System

Standardized on **GSAP `3.15` + ScrollTrigger + SplitText + `@gsap/react` + Lenis** (single ticker loop, `syncTouch: false`), modeled after the verified Sunex reference. See `docs/ANIMATION.md` for full specifications.

- Import all timing, easing, stagger, and trigger values from `lib/animations/presets.ts`.
- Reuse `RevealText`, `RevealImage`, `FadeIn`, `StaggerReveal`, and `CountUp` from `components/animations/`.
- Use `gsap.from()` so content remains visible without JavaScript; respect `prefers-reduced-motion: reduce`; play scroll reveals once per page visit.
- Only animation-engine runtime `transform` and `opacity` mutations are permitted — never static inline `style={{}}` attributes.
