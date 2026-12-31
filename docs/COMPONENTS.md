# Component Inventory — Vidhyan Cosmic Powers

Track all reusable components, their variants, and implementation status.

## Layout Components (`components/layout/`)

| Component           | Status    | File                     | Notes                                                                                                                                                                                       |
| :------------------ | :-------- | :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Container`         | Completed | `container.tsx`          | Centered `max-w-site` (`1280px`) with `px-gutter`                                                                                                                                           |
| `Section`           | Completed | `section.tsx`            | Variants: `surface` (`cream`, `muted`, `forest`, `dark`, `white`), `spacing` (`none`, `compact`, `default`, `lg`)                                                                           |
| `SectionHeading`    | Completed | `section-heading.tsx`    | Two-tone heading with coral-dot eyebrow and optional `id`; layouts: `left`, `center`, `split`; surfaces: `light`, `dark`                                                                    |
| `Header`            | Completed | `header.tsx`             | Global Cream header rendered inside `HeaderShell` with `HeaderTopBar` above on desktop; Server Component reading company, contact, and social data                                          |
| `HeaderTopBar`      | Completed | `header-top-bar.tsx`     | Transparent desktop contact top bar above floating navbar (email, phone, verified socials); scrolls away naturally while navbar stays sticky; hides unverified links                        |
| `HeaderShell`       | Completed | `header-shell.tsx`       | Client scroll-reactive wrapper transitioning smoothly from floating hero pill (`max-w-site`, `rounded-xl`) to docked full-width top bar (`rounded-none`, frosted)                           |
| `HeaderLogo`        | Completed | `header-logo.tsx`        | Temporary monogram + wordmark linking to `/` (official SVG logo pending client/Stitch export)                                                                                               |
| `DesktopNavigation` | Completed | `desktop-navigation.tsx` | Client nav shown at `lg+` with active coral underline and accessible `Our Businesses` disclosure dropdown (click, keyboard arrows, Home/End, Escape, outside-click)                         |
| `MobileNavigation`  | Completed | `mobile-navigation.tsx`  | Client Radix Dialog floating mobile menu below `lg` with expandable `Our Businesses` submenu, ≥44px touch targets, Escape dismissal, and full-width CTA                                     |
| `NavigationIcon`    | Completed | `navigation-icon.tsx`    | Shared icon mapper reusing `SolarPanelIcon`, `WindTurbineIcon`, and `PowerEnergyIcon` for business dropdown/submenu items                                                                   |
| `Footer`            | Completed | `footer.tsx`             | Global dark green footer (`bg-dark`, `SolarGridPattern`, `.footer-vignette`, `FooterWatermark`, shared nav/contact/social data, non-working pending social/legal items)                     |
| `FooterNavLinks`    | Completed | `footer-nav-links.tsx`   | Client footer link list with active route detection (`usePathname`, `aria-current="page"`), coral circular icon badge (`WindTurbineIcon` or `NavigationIcon`), and muted inactive state     |
| `BackToTopButton`   | Completed | `back-to-top-button.tsx` | Client circular Back to Top button respecting `prefers-reduced-motion` (`min-h-touch min-w-touch`)                                                                                          |
| `FooterYear`        | Completed | `footer-year.tsx`        | Client dynamic copyright year using `useSyncExternalStore` compatible with `cacheComponents`                                                                                                |
| `GlobalLoader`      | Completed | `global-loader.tsx`      | Full-screen dark green (`bg-dark`) Wind Turbine initial-entry loader reusing `WIND_TURBINE_GEOMETRY`, coral hub accent, subtle progress bar, reduced-motion static mode, `<noscript>` safe  |
| `InnerPageHero`     | Completed | `inner-page-hero.tsx`    | Reusable compact cinematic hero for inner pages (`/about`, `/businesses/*`) with dark green overlay, accessible breadcrumb nav, eyebrow, two-tone H1 `RevealText`, and supporting statement |

## About Us Sections (`components/sections/about/`)

| Component                | Status    | File                           | Notes                                                                                                   |
| :----------------------- | :-------- | :----------------------------- | :------------------------------------------------------------------------------------------------------ |
| `CompanyStorySection`    | Completed | `company-story-section.tsx`    | Asymmetric narrative + dual editorial image frame + integrated `03 Renewable Energy Business Areas` bar |
| `VisionMissionSection`   | Completed | `vision-mission-section.tsx`   | Contrasting Forest Green / Cream split composition with `SolarGridPattern` and `Eye`/`Compass` icons    |
| `EnergyPortfolioSection` | Completed | `energy-portfolio-section.tsx` | Three editorial image panels linking to `/businesses/solar-plant`, `/wind-mill`, and `/power-sales`     |
| `CoreValuesSection`      | Completed | `core-values-section.tsx`      | Compact numbered editorial ledger with icons and horizontal dividers                                    |
| `OurApproachSection`     | Completed | `our-approach-section.tsx`     | Four-stage connected horizontal-to-vertical process layout with energy-flow connectors                  |
| `SustainabilitySection`  | Completed | `sustainability-section.tsx`   | Cinematic photo paired with integrated Forest Green content panel and compact `Contact Our Team` button |

## Business Detail Sections (`components/sections/businesses/`)

| Component              | Status    | File                        | Notes                                                                                                                                          |
| :--------------------- | :-------- | :-------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `BusinessFaqSection`   | Completed | `business-faq-section.tsx`  | Shared FAQ band reusing `FaqAccordion` with split `SectionHeading` and compact `Contact Our Team` action                                       |
| `RelatedProjectsGrid`  | Completed | `related-projects-grid.tsx` | Shared category-filtered project grid reusing `Card` and `StatusBadge`; hides when no published items                                          |
| `solar-plant-sections` | Completed | `solar-plant-sections.tsx`  | `SolarOverviewSection`, `SolarSolutionsSection`, `SolarProcessSection`, `SolarBenefitsSection`                                                 |
| `wind-mill-sections`   | Completed | `wind-mill-sections.tsx`    | `WindOverviewSection`, `WindHowItWorksSection` (single-tower SVG diagram), `WindInfrastructureSection`, `WindAdvantagesSection`                |
| `power-sales-sections` | Completed | `power-sales-sections.tsx`  | `PowerOverviewSection`, `PowerFlowSection` (animated SVG flow), `PowerWhoWeServeSection`, `PowerBenefitsSection`, `PowerEnquiryProcessSection` |

## Blogs & Insights Sections (`components/sections/blogs/`)

| Component         | Status    | File                    | Notes                                                                                                                                             |
| :---------------- | :-------- | :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `BlogCard`        | Completed | `blog-card.tsx`         | Reusable editorial card (`aspect-project-card`, `ParallaxHoverImage`, category, date, reading time, title, excerpt, `Read Article` link)          |
| `BlogListingGrid` | Completed | `blog-listing-grid.tsx` | Client category filter (`All`, `Solar Energy`, `Wind Energy`, `Power Supply`, `Sustainability`, `aria-pressed`) paired with 2-column article grid |
| `BlogArticleBody` | Completed | `blog-article-body.tsx` | Editorial article template (`max-w-3xl` reading width, cover image, semantic headings/lists/paragraphs, back button, 2 related articles)          |

## Contact Us Sections (`components/sections/contact/`)

| Component                | Status    | File                           | Notes                                                                                                                                             |
| :----------------------- | :-------- | :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ContactOverviewSection` | Completed | `contact-overview-section.tsx` | Two-column layout: 4 compact contact cards (Phone, Email, Address, Working Hours) + social links beside shared `EnquiryForm` in Forest Green card |
| `EnquiryFocusSection`    | Completed | `enquiry-focus-section.tsx`    | Three-column enquiry category overview (Solar Plant, Wind Mill, Power Sales) with approved energy icons linking to `/businesses/*`                |
| `LocationMapSection`     | Completed | `location-map-section.tsx`     | Office address & hours panel paired with theme-matched Google Maps placeholder container (no fake coordinates)                                    |
| `ContactFaqSection`      | Completed | `contact-faq-section.tsx`      | Compact split `SectionHeading` + shared `FaqAccordion` band for contact-specific FAQs                                                             |

## Homepage Sections (`components/sections/home/`)

| Component                 | Status    | File                            | Notes                                                                                                                                                                                                         |
| :------------------------ | :-------- | :------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `HeroSection`             | Completed | `hero-section.tsx`              | Full-bleed Server Component matching Stitch Hero (`min-h-hero`, `.hero-overlay`, `.hero-reveal*`), `next/image` priority, `PowerEnergyIcon`, `LayoutGrid`, dual CTAs                                          |
| `AboutSection`            | Completed | `about-section.tsx`             | Server Component matching Stitch About Our Company (`min-h-about-collage`, overlapping collage, circular energy badge, `03` highlight, feature rows, wind photo, CTAs)                                        |
| `BusinessesSection`       | Completed | `businesses-section.tsx`        | Server Component wrapper for Our Businesses with interactive `BusinessesAccordion` client leaf                                                                                                                |
| `FeaturedProjectsSection` | Completed | `featured-projects-section.tsx` | Server Component matching Stitch Featured Projects (faded landscape bg, split heading, 3 equal-width `Card` items, `StatusBadge` Completed/Ongoing, `dl` metadata, `SignatureArrowIcon`, Coral CTA)           |
| `EnergyCapacitySection`   | Completed | `energy-capacity-section.tsx`   | Server Component matching Stitch Energy Footprint (muted cream surface, asymmetric heading + total installed highlight, `EnergyOrbitGraphic`, 3-column supporting metrics, disclaimer, coral arrow link)      |
| `EnergyOrbitGraphic`      | Completed | `energy-orbit-graphic.tsx`      | Lightweight decorative SVG radial solar & wind orbit visualization using semantic tokens (`currentColor`) and reduced-motion-safe ambient rotation                                                            |
| `WhyChooseUsSection`      | Completed | `why-choose-us-section.tsx`     | Server Component matching approved Stitch bento-grid redesign (asymmetric 3-column desktop grid, row-spanning image with Purpose caption, 4 Muted Cream cards with Forest Green hover state, coral arrow CTA) |

## UI Primitives (`components/ui/`)

| Component         | Status    | File                   | Variants / Notes                                                                                                                                      |
| :---------------- | :-------- | :--------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`          | Completed | `button.tsx`           | `coral` (default), `coral-accessible` (optional), `outline`, `outline-light`, `forest`, `light`, `link`; `asChild`, `loading`, leading/trailing icons |
| `IconButton`      | Completed | `icon-button.tsx`      | Square `48px` button requiring `aria-label`                                                                                                           |
| `TextLink`        | Completed | `text-link.tsx`        | `next/link` styled text link with optional trailing icon                                                                                              |
| `Card`            | Completed | `card.tsx`             | `default`, `muted`, `cream`, `dark`                                                                                                                   |
| `Badge`           | Completed | `badge.tsx`            | `outline`, `muted`, `forest`, `dark`                                                                                                                  |
| `StatusBadge`     | Completed | `status-badge.tsx`     | `success`, `error`, `neutral`, `completed`, `ongoing`; optional `icon` prop                                                                           |
| `Divider`         | Completed | `divider.tsx`          | `light`, `dark`                                                                                                                                       |
| `Input`           | Completed | `input.tsx`            | `h-button`, `rounded-input`, focus & invalid states                                                                                                   |
| `Textarea`        | Completed | `textarea.tsx`         | Vertical resize, focus & invalid states                                                                                                               |
| `FormField`       | Completed | `form-field.tsx`       | Radix Label + required indicator + hint/error (`role="alert"`)                                                                                        |
| `Select`          | Completed | `select.tsx`           | Client Radix Select wrapper with accessible states                                                                                                    |
| `Dialog`          | Completed | `dialog.tsx`           | Client Radix Dialog wrapper with `min-h-touch` close button                                                                                           |
| `Accordion`       | Completed | `accordion.tsx`        | Client Radix Accordion wrapper (`group-aria-expanded:rotate-180`)                                                                                     |
| `ResponsiveImage` | Completed | `responsive-image.tsx` | `next/image` wrapper with `rounded-media` and `object-cover`                                                                                          |
| `CapacityMetric`  | Completed | `capacity-metric.tsx`  | Reusable `primary` and `supporting` capacity statistic display with `data-metric-id`, `data-capacity-scope`, `data-capacity-unit`, and icon mapping   |

## Custom Brand Icons (`components/icons/`)

| Icon                    | Status    | Usage                                                                                                                                          |
| :---------------------- | :-------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `SignatureArrowIcon`    | Completed | Diagonal CTA arrow only                                                                                                                        |
| `WindTurbineIcon`       | Completed | Wind energy business & project visuals; canonical `WIND_TURBINE_GEOMETRY` (single tapered tower, no base line, 3 blades at 120°, circular hub) |
| `SolarPanelIcon`        | Completed | Solar energy visuals                                                                                                                           |
| `PowerEnergyIcon`       | Completed | Power supply visuals                                                                                                                           |
| `TransmissionTowerIcon` | Completed | Transmission / infrastructure visuals                                                                                                          |
| `SocialIcon`            | Completed | Shared Facebook, Instagram, and WhatsApp glyphs (reuses `WhatsAppIcon`)                                                                        |

## Background Patterns (`components/patterns/`)

| Component          | Status    | Notes                                          |
| :----------------- | :-------- | :--------------------------------------------- |
| `SolarGridPattern` | Completed | CSS-based photovoltaic grid (`dark` / `light`) |
| `FooterWatermark`  | Completed | Outlined `COSMIC POWERS` Manrope watermark     |

## Animation Primitives (`components/animations/`)

| Component            | Status    | File                       | Notes                                                                                                                                                       |
| :------------------- | :-------- | :------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AnimationProvider`  | Completed | `animation-provider.tsx`   | Root client boundary registering GSAP plugins, refreshing `ScrollTrigger` on route change, mounting `SmoothScroll`                                          |
| `SmoothScroll`       | Completed | `smooth-scroll.tsx`        | Lenis synced to GSAP ticker (`autoRaf: false`, `syncTouch: false`), anchor offset handling, reduced-motion safe                                             |
| `RevealText`         | Completed | `reveal-text.tsx`          | `SplitText` heading/text reveal gated on `document.fonts.ready`; preserves two-tone `<span>` spans, reverts DOM                                             |
| `RevealImage`        | Completed | `reveal-image.tsx`         | Opposing horizontal curtain wipe + subtle scale settle modeled on Sunex `.reveal`                                                                           |
| `ParallaxHoverImage` | Completed | `parallax-hover-image.tsx` | Signature cursor-responsive parallax image hover (fixed `1.06` overscan, ±9px/±7px clamped, `gsap.quickTo`, fine-pointer only, separate from `RevealImage`) |
| `FadeIn`             | Completed | `fade-in.tsx`              | Directional fade entrance with `immediate` mode for above-the-fold elements                                                                                 |
| `StaggerReveal`      | Completed | `stagger-reveal.tsx`       | Staggered scroll entrance for card grids, feature lists, contact rows, and footer columns                                                                   |
| `CountUp`            | Completed | `count-up.tsx`             | Scroll-triggered counter preserving decimals, commas, leading zeros; skips non-numeric placeholders                                                         |

## Admin CMS Components (`components/admin/`)

See `docs/ADMIN-DESIGN.md` for full CMS layout, color, typography, and accessibility specifications. Re-exported from `components/admin/index.ts`.

| Component            | Status    | File                       | Notes                                                                                                        |
| :------------------- | :-------- | :------------------------- | :----------------------------------------------------------------------------------------------------------- |
| `AdminShell`         | Completed | `admin-shell.tsx`          | Protected workspace wrapper coordinating sidebar collapse, mobile drawer, and `AdminToastProvider`           |
| `AdminSidebar`       | Completed | `admin-sidebar.tsx`        | Fixed Forest Green desktop sidebar (`w-64` / `w-18`), accessible mobile Radix Dialog drawer, Logout action   |
| `AdminTopbar`        | Completed | `admin-topbar.tsx`         | Sticky white topbar with mobile trigger, route title, View Website link, and Admin account dropdown menu     |
| `AdminDashboardView` | Completed | `admin-dashboard-view.tsx` | Live dashboard KPI cards, recent updates/audit tables, refresh via `GET /api/admin/dashboard`, quick actions |
| `AdminPageHeader`    | Completed | `admin-page-header.tsx`    | Breadcrumbs, compact Manrope title, description, and actions slot                                            |
| `AdminStatCard`      | Completed | `admin-stat-card.tsx`      | KPI stat card with `tabular-nums`, icon badge, and optional status breakdown chips                           |
| `AdminDataTable`     | Completed | `admin-data-table.tsx`     | Typed responsive table (`overflow-x-auto`) with built-in loading, error, and empty states                    |
| `TableToolbar`       | Completed | `table-toolbar.tsx`        | Responsive toolbar for search, filters, result count, and actions                                            |
| `SearchInput`        | Completed | `search-input.tsx`         | Accessible search input with leading icon and clear button                                                   |
| `StatusBadge`        | Completed | `status-badge.tsx`         | Semantic admin status badge (`published`, `draft`, `archived`, `new`, `in_progress`, `resolved`, etc.)       |
| `Pagination`         | Completed | `pagination.tsx`           | Accessible Previous/Next pagination with range summary                                                       |
| `FormField`          | Completed | `form-field.tsx`           | Light-surface admin wrapper over `components/ui/form-field.tsx`                                              |
| `FormSection`        | Completed | `form-section.tsx`         | White bordered card grouping form fields in a responsive grid                                                |
| `ConfirmDialog`      | Completed | `confirm-dialog.tsx`       | Radix Dialog confirmation modal with `default`/`danger` variants and loading dismiss guard                   |
| `AdminToastProvider` | Completed | `toast.tsx`                | Context + `useAdminToast()` accessible live-region toast notifications                                       |
| `EmptyState`         | Completed | `empty-state.tsx`          | Dashed bordered empty state with icon, guidance, and optional action                                         |
| `LoadingSkeleton`    | Completed | `loading-skeleton.tsx`     | `LoadingSkeleton`, `StatCardSkeleton`, `TableSkeleton`, and `DashboardSkeleton`                              |
| `ErrorState`         | Completed | `error-state.tsx`          | Accessible `role="alert"` error recovery card with Retry action                                              |

## Admin CMS Components (`components/admin/`)

See `docs/ADMIN-DESIGN.md` for full CMS layout, color, typography, and accessibility specifications. Re-exported from `components/admin/index.ts`.

| Component            | Status    | File                       | Notes                                                                                                        |
| :------------------- | :-------- | :------------------------- | :----------------------------------------------------------------------------------------------------------- |
| `AdminShell`         | Completed | `admin-shell.tsx`          | Protected workspace wrapper coordinating sidebar collapse, mobile drawer, and `AdminToastProvider`           |
| `AdminSidebar`       | Completed | `admin-sidebar.tsx`        | Fixed Forest Green desktop sidebar (`w-64` / `w-18`), accessible mobile Radix Dialog drawer, Logout action   |
| `AdminTopbar`        | Completed | `admin-topbar.tsx`         | Sticky white topbar with mobile trigger, route title, View Website link, and Admin account dropdown menu     |
| `AdminDashboardView` | Completed | `admin-dashboard-view.tsx` | Live dashboard KPI cards, recent updates/audit tables, refresh via `GET /api/admin/dashboard`, quick actions |
| `AdminPageHeader`    | Completed | `admin-page-header.tsx`    | Breadcrumbs, compact Manrope title, description, and actions slot                                            |
| `AdminStatCard`      | Completed | `admin-stat-card.tsx`      | KPI stat card with `tabular-nums`, icon badge, and optional status breakdown chips                           |
| `AdminDataTable`     | Completed | `admin-data-table.tsx`     | Typed responsive table (`overflow-x-auto`) with built-in loading, error, and empty states                    |
| `TableToolbar`       | Completed | `table-toolbar.tsx`        | Responsive toolbar for search, filters, result count, and actions                                            |
| `SearchInput`        | Completed | `search-input.tsx`         | Accessible search input with leading icon and clear button                                                   |
| `StatusBadge`        | Completed | `status-badge.tsx`         | Semantic admin status badge (`published`, `draft`, `archived`, `new`, `in_progress`, `resolved`, etc.)       |
| `Pagination`         | Completed | `pagination.tsx`           | Accessible Previous/Next pagination with range summary                                                       |
| `FormField`          | Completed | `form-field.tsx`           | Light-surface admin wrapper over `components/ui/form-field.tsx`                                              |
| `FormSection`        | Completed | `form-section.tsx`         | White bordered card grouping form fields in a responsive grid                                                |
| `ConfirmDialog`      | Completed | `confirm-dialog.tsx`       | Radix Dialog confirmation modal with `default`/`danger` variants and loading dismiss guard                   |
| `AdminToastProvider` | Completed | `toast.tsx`                | Context + `useAdminToast()` accessible live-region toast notifications                                       |
| `EmptyState`         | Completed | `empty-state.tsx`          | Dashed bordered empty state with icon, guidance, and optional action                                         |
| `LoadingSkeleton`    | Completed | `loading-skeleton.tsx`     | `LoadingSkeleton`, `StatCardSkeleton`, `TableSkeleton`, and `DashboardSkeleton`                              |
| `ErrorState`         | Completed | `error-state.tsx`          | Accessible `role="alert"` error recovery card with Retry action                                              |

## Usage Conventions

- Compose class names with `cn()` from `@/lib/utils/cn`.
- Never nest `<button>` inside `<a>` or `<a>` inside `<button>`.
- For link-styled buttons, use `<Button asChild><Link href="...">...</Link></Button>`.
- All components must pass `npm run check:design` with zero violations.
