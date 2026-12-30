/**
 * Centralized motion language tokens matching the verified live Sunex reference
 * (https://html.awaikenthemes.com/sunex/ — GSAP 3.15 + ScrollTrigger + SplitText + Lenis)
 * refined for Vidhyan Cosmic Powers.
 *
 * Key Sunex mechanics preserved:
 * - `.text-anime-style-3` (Hero `<h1>`): SplitText chars sliding from `x: 50` with `perspective: 400` and `back.out(1.2)`.
 * - `.text-anime-style-2` (Headings): SplitText chars sliding from `x: 20` with `power2.out` and `0.025s` stagger.
 * - `.reveal` (Images): Opposing horizontal curtain wipe (`xPercent: ±100` outer / `∓100` inner, `power2.out`, `1.0s`).
 * - `.image-anime` (Hover): Diagonal white sheen sweep (`600ms linear`).
 * - Lenis smooth wheel scrolling (`lerp: 0.1`, `wheelMultiplier: 1.35`, `syncTouch: false`).
 *
 * Pure constants safe to import from both Server Components and Client Components.
 */
export const MOTION_PRESETS = {
  ease: {
    out: "power2.out",
    strongOut: "back.out(1.2)",
    image: "power2.out",
    subtle: "power2.out",
    counter: "power2.out",
  },
  duration: {
    text: 1.0,
    heroText: 1.0,
    image: 1.0,
    fade: 0.9,
    staggerItem: 0.9,
    header: 0.78,
    counter: 2.4,
  },
  stagger: {
    card: 0.14,
    hero: 0.12,
    heroChar: 0.02,
    headingChar: 0.025,
    word: 0.05,
    line: 0.08,
    column: 0.12,
  },
  textAnime: {
    heroX: 50,
    heroPerspective: 400,
    heroEase: "back.out(1.2)",
    headingX: 20,
    headingDelay: 0.1,
    headingEase: "power2.out",
  },
  distance: {
    fade: 24,
    subtle: 16,
    large: 28,
  },
  scale: {
    imageFrom: 1,
    radialFrom: 0.94,
  },
  trigger: {
    start: "top 85%",
    heroStart: "top 90%",
    footerStart: "top 94%",
    once: true,
    toggleActions: "play none none none",
  },
  footerReveal: {
    scrubDesktop: 0.65,
    scrubMobile: 0.55,
    minScrollDistance: 320,
    bgScaleFrom: 1.035,
    bgOpacityFrom: 0.8,
    brandY: 36,
    orbitX: -16,
    colBaseY: 42,
    colStepY: 10,
    itemY: 12,
    watermarkY: 48,
    watermarkScaleFrom: 0.95,
    bottomY: 16,
  },
  lenis: {
    lerp: 0.1,
    wheelMultiplier: 1.35,
    touchMultiplier: 1.35,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
    respectReducedMotion: true,
    anchorOffset: -104,
  },
} as const;
