# Animation System — Vidhyan Cosmic Powers

Canonical scroll and entrance motion specification matching the verified **Sunex** reference (`https://html.awaikenthemes.com/sunex/index.html`) motion language while staying strictly within Next.js App Router, Tailwind CSS v4, and WCAG 2.2 AA reduced-motion standards.

## 1. Verified Sunex Reference Audit

Inspected via Chrome DevTools network requests, script headers, full JS files (`function.js`, `counter.min.js`, `magiccursor.js`, `parallaxie.js`, `wow.min.js`), CSS excerpts, accessibility snapshot, and screenshots at `1440px` and `390px`.

### Loaded Stack (Verified HTTP 200)

- **GSAP** `v3.15.0` (`gsap.min.js`), **ScrollTrigger** `v3.15.0`, **SplitText** `v3.15.0`
- **Lenis** `v1.3.26` (`lenis.min.js`): `new Lenis({ autoRaf: true, wheelMultiplier: 1.5, touchMultiplier: 1.5 })`, defaults `smoothWheel: true`, `lerp: 0.1`, `syncTouch: false`, `respectReducedMotion: true`
- **WOW.js** `v1.3.0` + **Animate.css** (`.animated` duration `1s`, `mobile: true`, sets `visibility: hidden` until revealed)
- **Custom counter plugin** (`counter.min.js`): `IntersectionObserver` (`threshold: 0.2`), linear `rAF` count from `0` over `3000ms`, respects `prefers-reduced-motion`
- **Other template scripts (not adopted):** jQuery `4.0.0`, Waypoints, Parallaxie `0.5` (disabled below `1024px`), Magic Cursor (`gsap.to` `0.7s` `expo.out`), Swiper `14.3.0`, Magnific Popup, SlickNav, YTPlayer.

### Observed Sunex Motion Mechanics

- **Heading & Text Reveals** (`initHeadingAnimation()` gated on `document.fonts.ready`):
  - `.text-anime-style-3` (hero `<h1>` and main section `<h2>`): `SplitText` `lines,words,chars`, `perspective: 400`, chars from `x: 50, opacity: 0`, `duration: 1`, `stagger: 0.02`, `Back.easeOut`, `start: "top 90%"`.
  - `.text-anime-style-2`: `SplitText` `chars,words`, chars from `x: 20, autoAlpha: 0`, `duration: 1`, `delay: 0.1`, `stagger: 0.03`, `power2.out`, `start: "top 85%"`.
  - `.text-anime-style-1`: `SplitText` `chars,words`, words from `x: 20, autoAlpha: 0`, `duration: 1`, `delay: 0.5`, `stagger: 0.05`, `power2.out`, `start: "top 85%"`.
  - `.text-effect`: scrubbed `SplitText` chars `opacity: 0.3, x: -7` → `1, 0` (`start: "top 92%"`, `end: "top 60%"`, `scrub: 1`).
- **Image Curtain Reveal (`.reveal`)**: Opposing horizontal slide timeline (`xPercent: -100` outer container, `xPercent: 100, scale: 1` inner image, `duration: 1`, `Power2.out`, `toggleActions: "play none none none"`).
- **Hover Sheen (`.image-anime`)**: Rotated white overlay expanding on hover (`600ms linear`).
- **Hero Stagger**: WOW.js `fadeInUp` with `0s`, `0.2s`, and `0.4s` delays.
- **Mobile Differences**: Parallaxie explicitly disabled when viewport `<= 1024px`; WOW animations stay enabled (`mobile: true`); Lenis leaves touch scrolling native (`syncTouch: false`); console showed 0 errors/warnings on mobile reload.

### Audit Limitations (Unverified Details)

- `evaluate_script` was denied by browser policy, so live JS object inspection, computed-style dumps, and exact whole-page DOM element counts were not performed.
- `get_network_request` truncated responses after ~10 KB, so full `data-wow-delay` values on lower sections and bottom `@media` rules in `custom.css` could not be inspected.

## 2. Project Implementation Stack

We intentionally omit jQuery, Bootstrap, WOW.js, Animate.css, Parallaxie, and Magic Cursor, and standardize on the already-installed stack:

- `gsap` (`^3.15.1`) — core engine, `ScrollTrigger`, `SplitText`
- `@gsap/react` (`^2.1.2`) — scoped `useGSAP` contexts & Strict Mode cleanup
- `lenis` (`^1.3.32`) — smooth wheel scrolling synced to **one** GSAP ticker loop (`autoRaf: false`, `syncTouch: false`, `respectReducedMotion: true`)

## 3. Centralized Presets (`lib/animations/presets.ts`)

| Token                   | Value          | Purpose                                   |
| :---------------------- | :------------- | :---------------------------------------- |
| `ease.out`              | `"power2.out"` | Word and line reveal easing               |
| `ease.reveal`           | `"sine.out"`   | Gradual deceleration for fades and lifts  |
| `ease.strongOut`        | `"back.out"`   | H1 and H2 character reveal easing         |
| `ease.image`            | `"sine.inOut"` | Gentle acceleration and braking for wipes |
| `ease.counter`          | `"power2.out"` | Verified numeric count-up easing          |
| `duration.text`         | `1s`           | Section heading reveal                    |
| `duration.heroText`     | `1s`           | Hero H1 reveal                            |
| `duration.image`        | `1.24s`        | Image curtain & scale settle              |
| `duration.fade`         | `1.12s`        | General directional fade-in               |
| `duration.staggerItem`  | `1.14s`        | Staggered card / item reveal duration     |
| `duration.header`       | `0.92s`        | Initial hero header bar entrance          |
| `duration.counter`      | `2.4s`         | Verified numeric count-up                 |
| `stagger.card`          | `0.16s`        | Card grid & feature row stagger           |
| `stagger.line`          | `0.08s`        | Masked heading line stagger               |
| `stagger.character`     | `0.02s`        | H1 and H2 character stagger               |
| `stagger.column`        | `0.14s`        | Contact rows, FAQ items & footer columns  |
| `distance.fade`         | `22px`         | Default entrance vertical/lateral offset  |
| `distance.subtle`       | `16px`         | Eyebrows, badges & hero secondary copy    |
| `scale.imageFrom`       | `1.04`         | Subtle inner image settle on reveal       |
| `trigger.start`         | `"top 85%"`    | Default ScrollTrigger entry position      |
| `trigger.headingStart`  | `"top 90%"`    | H1 and H2 character reveal entry          |
| `trigger.contentStart`  | `"top 92%"`    | Fade and card reveal entry position       |
| `trigger.imageStart`    | `"top bottom"` | Begin the wipe as the image enters        |
| `trigger.once`          | `true`         | Play once per page visit                  |
| `lenis.lerp`            | `0.1`          | Smooth wheel interpolation                |
| `lenis.wheelMultiplier` | `1.5`          | Wheel response from the Sunex reference   |
| `lenis.syncTouch`       | `false`        | Preserves native mobile touch scrolling   |

## 4. Reusable Components (`components/animations/`)

| Component            | Responsibility                                                                                                                                                                                |
| :------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AnimationProvider`  | Coalesces route, layout, font, and viewport refresh requests. Mounts `SmoothScroll` when the loader releases the scroll lock and exposes the hero readiness signal.                           |
| `SmoothScroll`       | Runs Lenis on `gsap.ticker`. Uses CSS scroll padding for same-page anchors, preserves keyboard focus, and gives history and Next.js control over route restoration.                           |
| `RevealText`         | Slides H1 and H2 characters horizontally with room to travel past line edges. The page clips motion at the viewport edge. Word widths preserve heading wraps during the split.                |
| `RevealImage`        | Runs the opposing transforms of the curtain and image on one timeline, with an optional scale settle.                                                                                         |
| `FadeIn`             | Directional fade entrance (`up`, `down`, `left`, `right`, `none`) with `MOTION_PRESETS.ease.reveal`, optional `scale`, and `immediate` mode coordinated with loader exit.                     |
| `StaggerReveal`      | Triggers each item at its own viewport entry and staggers items entering together. Supports direct children or a CSS `selector`.                                                              |
| `CountUp`            | Scroll-triggered numeric counter (`power2.out`) preserving decimals, commas, and leading zeros (`03`). Adapts duration for tiny counts; non-numeric placeholders render statically untouched. |
| `ParallaxMedia`      | Desktop-only hero parallax at `64rem` and up. The hero media uses its normal crop at smaller widths.                                                                                          |
| `FooterScrollReveal` | Uses a single scrubbed timeline for the footer columns and bottom elements. The timeline ends at the maximum scroll position and rebinds on route changes.                                    |

## 5. Mandatory Rules for Future Pages

1. Always reuse `components/animations/` and `lib/animations/presets.ts`; never duplicate ScrollTrigger/SplitText setup inside individual sections or hardcode easing/duration overrides.
2. Use `SectionHeading` for section titles and keep the supporting text on its own fade.
3. Coordinate above-the-fold hero/header entrances via `useLoaderReady()` (`GlobalLoader` starts exiting **first**, then triggers `markLoaderReady()` `140ms` into the fade — never wait for below-the-fold assets).
4. Use `gsap.from()` so all content stays visible without JavaScript or if animation initialization fails.
5. Use `useMotion` for scoped GSAP cleanup when dependencies or motion preferences change. Use one entrance per content block and target child content separately only when it moves independently.
6. Never write static inline `style={{}}` for animation states; runtime `transform`, `clipPath`, and `opacity` mutations are managed exclusively by GSAP.
7. Preserve native mobile touch scrolling (`syncTouch: false`) and sticky-header offset for hash links.
8. Avoid duplicate `ScrollTrigger.refresh()` calls; use the single coalesced scheduler inside `AnimationProvider`.
