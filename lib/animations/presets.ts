/**
 * Centralized motion language tokens matching the verified live Sunex reference
 * (https://html.awaikenthemes.com/sunex/ — GSAP 3.15 + ScrollTrigger + SplitText + Lenis)
 * refined for Vidhyan Cosmic Powers.
 *
 * Pure constants safe to import from both Server Components and Client Components.
 */
export const MOTION_PRESETS = {
  ease: {
    out: "power2.out",
    reveal: "sine.out",
    image: "sine.inOut",
    subtle: "power2.out",
    counter: "power2.out",
  },
  duration: {
    text: 1.0,
    image: 1.24,
    fade: 1.12,
    staggerItem: 1.14,
    header: 0.92,
    counter: 2.4,
  },
  stagger: {
    card: 0.16,
    hero: 0.14,
    word: 0.05,
    line: 0.08,
    column: 0.14,
  },
  heroDelay: {
    description: 0.36,
    actions: 0.49,
  },
  textReveal: {
    heading: {
      from: { x: 50, opacity: 0 },
      duration: 1,
      stagger: 0.02,
      ease: "back.out(1.70158)",
      perspective: 400,
      start: "clamp(top 90%)",
    },
    lines: { yPercent: 105, opacity: 0.3 },
    words: { x: 20, opacity: 0 },
  },
  distance: {
    fade: 22,
    subtle: 16,
    large: 28,
  },
  scale: {
    imageFrom: 1.04,
    radialFrom: 0.94,
  },
  trigger: {
    start: "top 85%",
    contentStart: "top 92%",
    imageStart: "top bottom",
    counterStart: "top 94%",
    once: true,
    toggleActions: "play none none none",
  },
  footerReveal: {
    desktopStart: "clamp(bottom bottom)",
    mobileStart: "clamp(top 95%)",
    scrub: 0.5,
    columnY: 24,
    columnOpacity: 0.62,
    columnDuration: 0.62,
    outroY: 12,
    outroOpacity: 0.55,
    outroDuration: 0.42,
    outroStart: 0.24,
    stagger: 0.055,
  },
  desktopQuery: "(width >= 64rem)",
  mobileQuery: "(width < 64rem)",
  parallax: {
    scrub: 0.28,
    lagRatio: 0.45,
    scaleFrom: 1.07,
    duration: 1.8,
  },
  imageHover: {
    overscan: 1.06,
    maxX: 9,
    maxY: 7,
    duration: 0.65,
    ease: "power3.out",
    pointerQuery: "(hover: hover) and (pointer: fine)",
  },
  lenis: {
    lerp: 0.1,
    wheelMultiplier: 1.5,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
    respectReducedMotion: true,
    stopInertiaOnNavigate: true,
  },
} as const;
