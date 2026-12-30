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
  - `.text-anime-style-3` (hero `<h1>`): `SplitText` `lines,words,chars`, `perspective: 400`, chars from `x: 50, opacity: 0`, `duration: 1`, `stagger: 0.02`, `Back.easeOut`, `start: "top 90%"`.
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

| Token               | Value          | Purpose                                  |
| :------------------ | :------------- | :--------------------------------------- |
| `ease.out`          | `"power3.out"` | Default heading, fade, stagger easing    |
| `ease.image`        | `"power2.out"` | Curtain reveal easing                    |
| `duration.text`     | `0.85s`        | Section heading reveal                   |
| `duration.heroText` | `0.9s`         | Hero `<h1>` reveal                       |
| `duration.image`    | `1.1s`         | Image curtain & scale settle             |
| `duration.fade`     | `0.7s`         | General directional fade-in              |
| `duration.counter`  | `1.8s`         | Verified numeric count-up                |
| `stagger.card`      | `0.13s`        | Card grid & feature row stagger          |
| `stagger.column`    | `0.1s`         | Contact rows & footer columns            |
| `distance.fade`     | `24px`         | Default entrance vertical/lateral offset |
| `scale.imageFrom`   | `1.05`         | Subtle inner image settle on reveal      |
| `trigger.start`     | `"top 85%"`    | ScrollTrigger entry position             |
| `trigger.once`      | `true`         | Play once per page visit                 |
| `lenis.lerp`        | `0.1`          | Smooth wheel interpolation               |
| `lenis.syncTouch`   | `false`        | Preserves native mobile touch scrolling  |

## 4. Reusable Components (`components/animations/`)

| Component           | Responsibility                                                                                                                                |
| :------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| `AnimationProvider` | Root client boundary registering GSAP plugins once, refreshing `ScrollTrigger` on route change, and mounting `SmoothScroll`.                  |
| `SmoothScroll`      | Lenis instance synced to `gsap.ticker` (`autoRaf: false`), anchor-link handling with sticky header offset (`-104px`), reduced-motion toggle.  |
| `RevealText`        | `SplitText` reveal gated on `document.fonts.ready`; preserves responsive line wrapping and two-tone `<span>` accents; reverts DOM on finish.  |
| `RevealImage`       | Opposing horizontal curtain wipe (`xPercent` ±100) + subtle `scale: 1.05 → 1` settle using `gsap.from()` so images stay visible without JS.   |
| `FadeIn`            | Directional fade entrance (`up`, `down`, `left`, `right`, `none`) with optional `scale` and `immediate` mode for above-the-fold content.      |
| `StaggerReveal`     | Staggered entrance for direct children or a CSS `selector` (`article`, `li`, `[data-bento-item]`, `[data-footer-col]`).                       |
| `CountUp`           | Scroll-triggered numeric counter preserving decimals, commas, and leading zeros (`03`). Non-numeric placeholders render statically untouched. |

## 5. Mandatory Rules for Future Pages

1. Always reuse `components/animations/` and `lib/animations/presets.ts`; never duplicate ScrollTrigger/SplitText setup inside individual sections.
2. Keep `SectionHeading` as the standard heading component (it automatically applies `RevealText` and `FadeIn`).
3. Use `gsap.from()` so all content stays visible without JavaScript or if animation initialization fails.
4. Always scope animations with `useGSAP({ scope })` and respect `prefers-reduced-motion: reduce`.
5. Never write static inline `style={{}}` for animation states; runtime `transform` and `opacity` mutations are managed exclusively by GSAP.
6. Preserve native mobile touch scrolling (`syncTouch: false`) and sticky-header offset for hash links.
