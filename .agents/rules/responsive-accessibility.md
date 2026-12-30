---
trigger: always_on
description: Mobile-first responsive layout and WCAG 2.2 AA accessibility requirements.
---

# Responsive & Accessibility

- Write mobile-first Tailwind classes and verify: `320px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, and `1920px`.
- Prevent horizontal overflow at every breakpoint (`overflow-x: clip` on `body`).
- Use `Container` (`max-w-site`, `px-gutter`) and `Section` (`py-section`).
- Maintain semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), single `<h1>` per page, and logical heading order.
- Target ≥ 44px touch areas (`min-h-touch`) for mobile interactive controls.
- Maintain ≥ 4.5:1 normal-text contrast and ≥ 3:1 large-text contrast. Note: original Coral `#FF7867` + Cream `#F8F4E8` is 2.35:1 — document its use and prefer `coral-accessible` (`#B53D2F`, 5.20:1) where WCAG AA compliance is required.
- Always provide accessible names for icon-only buttons, labels for form inputs, and meaningful `alt` text for images.
- Respect `prefers-reduced-motion`.
