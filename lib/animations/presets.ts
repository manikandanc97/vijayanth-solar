/**
 * Centralized motion language tokens matching the verified Sunex reference
 * (GSAP 3.15 + ScrollTrigger + SplitText + Lenis) refined for Vidhyan Cosmic Powers.
 *
 * Pure constants safe to import from both Server Components and Client Components.
 */
export const MOTION_PRESETS = {
  ease: {
    out: "power2.out",
    image: "power2.out",
    subtle: "power1.out",
    counter: "power1.out",
  },
  duration: {
    text: 1.15,
    heroText: 1.15,
    image: 1.3,
    fade: 1.05,
    staggerItem: 1.0,
    header: 0.9,
    counter: 2.6,
  },
  stagger: {
    card: 0.14,
    hero: 0.12,
    heroChar: 0.025,
    headingChar: 0.028,
    word: 0.055,
    line: 0.1,
    column: 0.12,
  },
  textAnime: {
    heroX: 28,
    heroPerspective: 400,
    heroEase: "power2.out",
    headingX: 18,
    headingDelay: 0.08,
    headingEase: "power2.out",
  },
  distance: {
    fade: 20,
    subtle: 12,
    large: 24,
  },
  scale: {
    imageFrom: 1.04,
    radialFrom: 0.94,
  },
  trigger: {
    start: "top 88%",
    heroStart: "top 95%",
    footerStart: "top 94%",
    once: true,
    toggleActions: "play none none none",
  },
  lenis: {
    lerp: 0.065,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.1,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
    respectReducedMotion: true,
    anchorOffset: -104,
  },
} as const;
