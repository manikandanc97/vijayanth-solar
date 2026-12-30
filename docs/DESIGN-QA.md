# Design & Accessibility QA — Vidhyan Cosmic Powers

## 1. Reference & Verification Viewports

- **Primary Design References:** `1440px` desktop, `390px` mobile
- **All Required Breakpoints:**
  - `320px` (small mobile)
  - `390px` (design-reference mobile)
  - `768px` (tablet)
  - `1024px` (small desktop)
  - `1280px` (desktop)
  - `1440px` (design-reference desktop)
  - `1920px` (large desktop)

## 2. Visual Verification Checklist

- [ ] Matches approved Google Stitch layout, hierarchy, and composition.
- [ ] Fonts loaded properly (`Manrope` for headings, `Inter` for body/UI).
- [ ] Colors match canonical tokens in `docs/DESIGN.md` (no off-brand hex values).
- [ ] Section spacing and `1280px` container alignment (`80px` margins at `1440px`).
- [ ] Consistent card/image border radii and zero border radius on outer sections.
- [ ] Custom icons (`SignatureArrowIcon`, `WindTurbineIcon`, etc.) match optical weight.
- [ ] Zero horizontal overflow (`scrollWidth <= innerWidth`) across all 7 viewports.

## 3. Accessibility Checklist (WCAG 2.2 AA)

- [ ] Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`) and single `<h1>`.
- [ ] Keyboard navigation and visible `:focus-visible` ring on every interactive control.
- [ ] Mobile interactive touch targets ≥ `44px` (`min-h-touch`).
- [ ] Explicit `<label>` associations and `role="alert"` error messages on forms.
- [ ] Meaningful `alt` text on content images; `aria-hidden="true"` on decorative icons/patterns.
- [ ] `prefers-reduced-motion: reduce` disables non-essential animation.
- [ ] Text contrast ≥ `4.5:1` (normal) / `3.0:1` (large).

## 4. Known Design Exceptions & Open Decisions

- **Original Coral CTA Contrast:** Coral `#FF7867` background (hover `#F26655`) with Cream `#F8F4E8` text/icon is the canonical **default** `variant="coral"` matching Google Stitch. This combination measures **2.35:1**, below WCAG 2.2 AA (`4.5:1` normal / `3.0:1` large). Accessible Coral (`#B53D2F` with Cream `#F8F4E8`, **5.20:1**) is retained as optional `variant="coral-accessible"` for production accessibility review.

## 5. Missing Design References & Assets Inventory

Stitch project `projects/13321528990238563396` ("Vijayanth Solar Design System") lists two screens: `node_3455428337903841302` ("Home — Desktop", 1440×7647) and `node_11470006088512614007` ("Home — Mobile", 390×10733). During Section 01 implementation, Stitch `download_file` returned `failed to read body: context canceled`, so exact visual comparison against the Stitch export remains pending.

Required before/during respective sections:

- [ ] Downloaded Google Stitch screenshots / HTML exports for desktop (`1440px`) and mobile (`390px`) for exact visual parity checks.
- [ ] Official Vidhyan Cosmic Powers brand logo (SVG) — `HeaderLogo` currently uses a temporary `VC` monogram + wordmark.
- [ ] Hero photography (WebP/AVIF, high resolution).
- [ ] About section photographs.
- [ ] Business category photographs (Solar Energy, Wind Energy, Power Supply).
- [ ] Verified Featured Project photographs (clearly distinguished from illustrative imagery).
- [ ] Subtle renewable landscape silhouette asset for Featured Projects background.
- [ ] Verified company contact details (phone, email, WhatsApp number, address) and social URLs.
