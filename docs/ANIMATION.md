# Animation System — Vidhyan Cosmic Powers

Canonical scroll and entrance motion specification matching the verified **Sunex** reference (`https://html.awaikenthemes.com/sunex/index.html`) motion language while staying strictly within Next.js App Router, Tailwind CSS v4, and WCAG 2.2 AA reduced-motion standards.

## 1. Verified Sunex Reference Audit

Heading audit used Chromium DevTools Protocol, the rendered DOM, the loaded `js/function.js` and GSAP assets, and scroll playback at `1440px`, `768px`, and `390px`.

### Loaded Stack (Verified HTTP 200)

- **GSAP** `v3.15.0` (`gsap.min.js`), **ScrollTrigger** `v3.15.0`, **SplitText** `v3.15.0`
- **Lenis** `v1.3.26` (`lenis.min.js`): `new Lenis({ autoRaf: true, wheelMultiplier: 1.5, touchMultiplier: 1.5 })`, defaults `smoothWheel: true`, `lerp: 0.1`, `syncTouch: false`, `respectReducedMotion: true`
- **WOW.js** `v1.3.0` + **Animate.css** (`.animated` duration `1s`, `mobile: true`, sets `visibility: hidden` until revealed)
- **Custom counter plugin** (`counter.min.js`): `IntersectionObserver` (`threshold: 0.2`), linear `rAF` count from `0` over `3000ms`, respects `prefers-reduced-motion`
- **Other template scripts (not adopted):** jQuery `4.0.0`, Waypoints, Parallaxie `0.5` (disabled below `1024px`), Magic Cursor (`gsap.to` `0.7s` `expo.out`), Swiper `14.3.0`, Magnific Popup, SlickNav, YTPlayer.

### Observed Sunex Motion Mechanics

Sunex initializes text reveals after `document.fonts.ready`. The home page uses `.text-anime-style-3` on its hero H1 and ten editorial H2s. Its numeric, card, accordion, and footer headings use their own behavior.

| Class                 | Split and targets                                          | Motion and trigger                                                                                                                                |
| :-------------------- | :--------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.text-anime-style-3` | `lines,words,chars` with `split-line`; animates characters | Unmasked horizontal `x: 50 → 0`, opacity `0 → 1`, `400px` perspective, `1s` per character, `0.02s` stagger, zero delay, `Back.easeOut`, `top 90%` |
| `.text-anime-style-2` | `chars,words`; animates characters                         | `x: 20 → 0`, `autoAlpha: 0 → 1`, `1s` duration, `0.1s` delay, `0.03s` stagger, `power2.out`, `top 85%`                                            |
| `.text-anime-style-1` | `chars,words`; animates words                              | `x: 20 → 0`, `autoAlpha: 0 → 1`, `1s` duration, `0.5s` delay, `0.05s` stagger, GSAP default ease, `top 85%`                                       |

Style 3 uses ScrollTrigger's default play-on-enter actions with no scrub. Browser playback showed the tween continuing after scrolling stopped, a small horizontal overshoot from `Back.easeOut`, and a completed heading on return. Sunex retains its generated wrappers. Styles 1 and 2 are defined in the script and absent from the home H1/H2 elements. The separate `.text-effect` scrub runs from `top 92%` to `top 60%` and animates characters from `x: -7` and `0.3` opacity.

### Other Reference Effects

- **Image Curtain Reveal (`.reveal`)**: Opposing horizontal slide timeline (`xPercent: -100` outer container, `xPercent: 100, scale: 1` inner image, `duration: 1`, `Power2.out`, `toggleActions: "play none none none"`).
- **Hover Sheen (`.image-anime`)**: Rotated white overlay expanding on hover (`600ms linear`).
- **Hero Stagger**: WOW.js `fadeInUp` with `0s`, `0.2s`, and `0.4s` delays.
- **Mobile Differences**: Parallaxie explicitly disabled when viewport `<= 1024px`; WOW animations stay enabled (`mobile: true`); Lenis leaves touch scrolling native (`syncTouch: false`); console showed 0 errors/warnings on mobile reload.

## 2. Project Implementation Stack

We intentionally omit jQuery, Bootstrap, WOW.js, Animate.css, Parallaxie, and Magic Cursor, and standardize on the already-installed stack:

- `gsap` (`^3.15.1`) — core engine, `ScrollTrigger`, `SplitText`
- `@gsap/react` (`^2.1.2`) — scoped `useGSAP` contexts & Strict Mode cleanup
- `lenis` (`^1.3.32`) — smooth wheel scrolling synced to **one** GSAP ticker loop (`autoRaf: false`, `syncTouch: false`, `respectReducedMotion: true`)

## 3. Centralized Presets (`lib/animations/presets.ts`)

| Token                     | Value                                                                                                    | Purpose                                             |
| :------------------------ | :------------------------------------------------------------------------------------------------------- | :-------------------------------------------------- |
| `ease.out`                | `"power2.out"`                                                                                           | Word and line reveal easing                         |
| `ease.reveal`             | `"sine.out"`                                                                                             | Gradual deceleration for fades and lifts            |
| `ease.image`              | `"sine.inOut"`                                                                                           | Gentle acceleration and braking for wipes           |
| `ease.counter`            | `"power2.out"`                                                                                           | Verified numeric count-up easing                    |
| `duration.text`           | `1s`                                                                                                     | Line and word reveal duration                       |
| `duration.image`          | `1.24s`                                                                                                  | Image curtain & scale settle                        |
| `duration.fade`           | `1.12s`                                                                                                  | General directional fade-in                         |
| `duration.staggerItem`    | `1.14s`                                                                                                  | Staggered card / item reveal duration               |
| `duration.header`         | `0.92s`                                                                                                  | Initial hero header bar entrance                    |
| `duration.counter`        | `2.4s`                                                                                                   | Verified numeric count-up                           |
| `stagger.card`            | `0.16s`                                                                                                  | Card grid & feature row stagger                     |
| `stagger.line`            | `0.08s`                                                                                                  | Masked heading line stagger                         |
| `stagger.column`          | `0.14s`                                                                                                  | Contact rows, FAQ items & footer columns            |
| `distance.fade`           | `22px`                                                                                                   | Default entrance vertical/lateral offset            |
| `distance.subtle`         | `16px`                                                                                                   | Eyebrows, badges & hero secondary copy              |
| `scale.imageFrom`         | `1.04`                                                                                                   | Subtle inner image settle on reveal                 |
| `trigger.start`           | `"top 85%"`                                                                                              | Default ScrollTrigger entry position                |
| `textReveal.heading`      | `x: 50`, `opacity: 0`, `1s`, `0.02s` stagger, `back.out(1.70158)`, `400px` perspective, `clamp(top 90%)` | Shared Sunex Style 3 preset for editorial H1/H2     |
| `trigger.contentStart`    | `"top 92%"`                                                                                              | Fade and card reveal entry position                 |
| `trigger.imageStart`      | `"top bottom"`                                                                                           | Begin the wipe as the image enters                  |
| `trigger.once`            | `true`                                                                                                   | Play once per page visit                            |
| `lenis.lerp`              | `0.1`                                                                                                    | Smooth wheel interpolation                          |
| `lenis.wheelMultiplier`   | `1.5`                                                                                                    | Wheel response from the Sunex reference             |
| `lenis.syncTouch`         | `false`                                                                                                  | Preserves native mobile touch scrolling             |
| `imageHover.overscan`     | `1.06`                                                                                                   | Fixed inner image overscan to prevent exposed edges |
| `imageHover.maxX`         | `9px`                                                                                                    | Maximum horizontal cursor-opposite shift            |
| `imageHover.maxY`         | `7px`                                                                                                    | Maximum vertical cursor-opposite shift              |
| `imageHover.duration`     | `0.65s`                                                                                                  | `gsap.quickTo` smoothing duration                   |
| `imageHover.ease`         | `"power3.out"`                                                                                           | Refined deceleration for hover parallax             |
| `imageHover.pointerQuery` | `"(hover: hover) and (pointer: fine)"`                                                                   | Enables hover parallax only on fine pointers        |

## 4. Reusable Components (`components/animations/`)

| Component            | Responsibility                                                                                                                                                                                                                                                                                                                                                                                                                              |
| :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AnimationProvider`  | Coalesces route, layout, font, and viewport refresh requests. Mounts `SmoothScroll` when the loader releases the scroll lock and exposes the hero readiness signal.                                                                                                                                                                                                                                                                         |
| `SmoothScroll`       | Runs Lenis on `gsap.ticker`. Uses CSS scroll padding for same-page anchors, preserves keyboard focus, and gives history and Next.js control over route restoration.                                                                                                                                                                                                                                                                         |
| `RevealText`         | Applies one unmasked character tween to editorial H1/H2. The hero starts when loader readiness is signaled. Section headings start once at `clamp(top 90%)`. SplitText measures words before splitting glyphs, carries elapsed time across width and font changes, and restores the semantic markup on completion.                                                                                                                          |
| `RevealImage`        | Runs the opposing transforms of the curtain and image on one timeline, with an optional scale settle.                                                                                                                                                                                                                                                                                                                                       |
| `FadeIn`             | Directional fade entrance (`up`, `down`, `left`, `right`, `none`) with `MOTION_PRESETS.ease.reveal`, optional `scale`, and `immediate` mode coordinated with loader exit.                                                                                                                                                                                                                                                                   |
| `StaggerReveal`      | Triggers each item at its own viewport entry and staggers items entering together. Supports direct children or a CSS `selector`.                                                                                                                                                                                                                                                                                                            |
| `CountUp`            | Scroll-triggered numeric counter (`power2.out`) preserving decimals, commas, and leading zeros (`03`). Adapts duration for tiny counts; non-numeric placeholders render statically untouched.                                                                                                                                                                                                                                               |
| `ParallaxMedia`      | Desktop-only hero parallax at `64rem` and up. The hero media uses its normal crop at smaller widths.                                                                                                                                                                                                                                                                                                                                        |
| `ParallaxHoverImage` | Signature cursor-responsive parallax hover for editorial and card photographs. Keeps the outer frame stationary, uses fixed `1.06` overscan, shifts the inner image gently opposite the cursor (clamped to ±9px X / ±7px Y and available overscan) via `gsap.quickTo`, resets smoothly on pointer leave, runs only on `(hover: hover) and (pointer: fine)` with motion allowed, and stays separate from `RevealImage` scroll-reveal layers. |
| `FooterScrollReveal` | Uses a single scrubbed timeline for the footer columns and bottom elements. The timeline ends at the maximum scroll position and rebinds on route changes.                                                                                                                                                                                                                                                                                  |

## 5. Mandatory Rules for Future Pages

1. Always reuse `components/animations/` and `lib/animations/presets.ts`; never duplicate ScrollTrigger/SplitText setup inside individual sections or hardcode easing/duration overrides.
2. Use `SectionHeading` for public-page titles and editorial section H2s. Wrap custom editorial H1/H2 markup in `RevealText`. Apply the heading preset once per page visit and keep supporting copy in separate wrappers. Keep counters, card titles, and utility headings on their existing treatments.
3. Coordinate above-the-fold hero/header entrances via `useLoaderReady()` (`GlobalLoader` starts exiting **first**, then triggers `markLoaderReady()` `140ms` into the fade — never wait for below-the-fold assets).
4. Use `gsap.from()` so all content stays visible without JavaScript or if animation initialization fails.
5. Use `useMotion` for scoped GSAP cleanup when dependencies or motion preferences change. Use one entrance per content block and target child content separately only when it moves independently.
6. Keep JS-disabled and reduced-motion headings readable. Use the SplitText `onSplit` return value with `autoSplit` to preserve the tween time on reflow. Keep lines unmasked so the horizontal motion stays visible at the ends of a line. GSAP manages temporary `transform`, `opacity`, `perspective`, and generated wrapper styles, including measured word widths, at runtime.
7. Preserve native mobile touch scrolling (`syncTouch: false`) and sticky-header offset for hash links.
8. Avoid duplicate `ScrollTrigger.refresh()` calls; use the single coalesced scheduler inside `AnimationProvider`.
9. Use `ParallaxHoverImage` for eligible editorial and card photographs (About, Businesses, Projects, Why Choose Us, Blog, and future content cards). Do **not** add hover zoom, rotation, 3D tilt, shine sweeps, masks, color overlays, or border animations to images. Wrap `ParallaxHoverImage` **inside** `RevealImage` so hover and scroll-reveal transforms remain on separate layers. For overlaid panels (such as `BusinessesAccordion`), add `data-parallax-hover-trigger="true"` to the stationary panel container. Exclude logos, icons, hero backgrounds, and decorative graphics.
