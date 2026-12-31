# Admin CMS Design Reference — Vidhyan Cosmic Powers

Canonical design specification for the protected `/admin` CMS workspace. Complements `docs/DESIGN.md` (public brand tokens), `docs/BACKEND.md`, `docs/DATABASE.md`, and `docs/API.md`.

## 1. Visual Identity & Tokens

The Admin CMS shares the brand palette from `app/globals.css` with restrained, productivity-focused surfaces. No cinematic animations, decorative photography, gradients, or oversized editorial headings.

| Role                | Token                      | Value     | Usage                                          |
| ------------------- | -------------------------- | --------- | ---------------------------------------------- |
| Workspace Canvas    | `bg-cream`                 | `#f8f4e8` | Main scrollable content background             |
| Card / Topbar       | `bg-surface-white`         | `#ffffff` | Stat cards, tables, form sections, topbar      |
| Sidebar Background  | `bg-forest`                | `#174d35` | Fixed desktop sidebar & mobile drawer          |
| Sidebar Hover       | `bg-sidebar-hover`         | `#1d573d` | Hover state for sidebar items                  |
| Sidebar Active      | `bg-sidebar-active`        | `#215f44` | Active route pill (with Coral icon accent)     |
| Borders             | `border-subtle`            | `#d9d4c5` | Card, topbar, table, and divider hairlines     |
| Dark Borders        | `border-border-dark`       | `#25503d` | Sidebar section separators and disabled badges |
| Primary Text        | `text-forest`              | `#174d35` | Headings, values, active labels                |
| Secondary Text      | `text-text-secondary`      | `#335244` | Descriptions, metadata, table headers          |
| Primary CTA Button  | `bg-coral` / `text-forest` | `#ff7867` | Refresh / Save / Create actions with icons     |
| Published / Active  | `bg-success-surface`       | `#dcfce7` | Paired with `text-success` (`#15803d`)         |
| Draft / Pending     | `bg-warning-surface`       | `#fef3c7` | Paired with `text-warning` (`#92400e`)         |
| Archived / Inactive | `bg-muted`                 | `#efe9d8` | Paired with `text-text-secondary` (`#335244`)  |
| Info / New Enquiry  | `bg-info-surface`          | `#dbeafe` | Paired with `text-info` (`#1e40af`)            |
| Error / Destructive | `bg-error-surface`         | `#fee2e2` | Paired with `text-error` (`#b91c1c`)           |

## 2. Layout & Isolation

- **Route isolation:** Protected routes live under `app/admin/(protected)/` and inherit `AdminShell` (`AdminSidebar` + `AdminTopbar` + `AdminToastProvider`). `/admin/login` stays outside `(protected)` and remains isolated from the workspace chrome.
- **Desktop (`>= 1024px`):** Fixed Forest Green sidebar (`w-64` / `256px`, collapsible to `w-18` / `72px`), sticky white topbar (`h-16` / `64px`), Cream scrollable content area constrained to `max-w-site`.
- **Mobile (`< 1024px`):** Compact topbar with menu trigger opening an accessible Radix Dialog navigation drawer (`w-72 max-w-full`). Zero horizontal page overflow; tables scroll inside `overflow-x-auto`.
- **Navigation config:** Canonical sidebar items and groups live in `config/admin-navigation.ts`. Upcoming modules stay disabled (`enabled: false`, `aria-disabled="true"`, "Soon" badge) until their real routes exist. Never add broken links.

## 3. Typography & Density

- **Headings:** `font-display` (Manrope) — compact scales (`text-heading-3` for page titles, `text-feature-title` for section titles, `text-heading-2` with `tabular-nums` for stat card KPIs).
- **Body & UI:** `font-sans` (Inter) — `text-supporting` (14px) for table cells, forms, controls, and descriptions; `text-xs` (12px) for table column headers, status badges, and timestamps.
- **Radius:** `rounded-card` for cards/tables/sections, `rounded-button` for buttons/nav items/chips, `rounded-input` for inputs.
- **Elevation:** Flat bordered cards on desktop (`border border-subtle`); `shadow-floating` reserved for popovers, dialogs, mobile drawer, and toast notifications.

## 4. Shared CMS Components (`components/admin/`)

All shared components are re-exported from `components/admin/index.ts`.

| Component            | File                    | Responsibility                                                              |
| -------------------- | ----------------------- | --------------------------------------------------------------------------- |
| `AdminShell`         | `admin-shell.tsx`       | Coordinates sidebar collapse, mobile drawer, and `AdminToastProvider`       |
| `AdminSidebar`       | `admin-sidebar.tsx`     | Fixed desktop sidebar + accessible mobile drawer + Logout action            |
| `AdminTopbar`        | `admin-topbar.tsx`      | Sticky white topbar, page title, View Website link, account menu            |
| `AdminPageHeader`    | `admin-page-header.tsx` | Breadcrumbs, compact title, description, and primary actions slot           |
| `AdminStatCard`      | `admin-stat-card.tsx`   | KPI card with tabular count, icon, and optional status breakdown            |
| `AdminDataTable`     | `admin-data-table.tsx`  | Typed responsive table with loading, error, and empty states                |
| `TableToolbar`       | `table-toolbar.tsx`     | Search, filter, result count, and bulk/primary action row                   |
| `SearchInput`        | `search-input.tsx`      | Accessible search field with leading icon and clear button                  |
| `StatusBadge`        | `status-badge.tsx`      | Semantic badge for `published`, `draft`, `archived`, enquiry states         |
| `Pagination`         | `pagination.tsx`        | Accessible Previous/Next pagination with range summary                      |
| `FormField`          | `form-field.tsx`        | Light-surface wrapper around `components/ui/form-field.tsx`                 |
| `FormSection`        | `form-section.tsx`      | White bordered card grouping form fields in a responsive grid               |
| `ConfirmDialog`      | `confirm-dialog.tsx`    | Radix Dialog confirmation modal with danger variant & loading guard         |
| `AdminToastProvider` | `toast.tsx`             | Context + `useAdminToast()` live-region toast notifications                 |
| `EmptyState`         | `empty-state.tsx`       | Dashed bordered empty state with icon, guidance, and optional action        |
| `LoadingSkeleton`    | `loading-skeleton.tsx`  | `LoadingSkeleton`, `StatCardSkeleton`, `TableSkeleton`, `DashboardSkeleton` |
| `ErrorState`         | `error-state.tsx`       | `role="alert"` recovery card with retry action                              |

## 5. Rules & Guardrails

1. **Strict Tailwind:** No arbitrary values, no arbitrary variants, no inline `style={{}}`, no hardcoded hex colors, no dynamic class string concatenation. Verified by `npm run check:design`.
2. **Icons:** Every actionable `<Button>` requires a contextual `lucide-react` icon matching its action. Coral buttons use Forest Green (`#174d35`) text and icons.
3. **Accessibility:** Semantic landmarks (`aside`, `header`, `nav`, `main`, `table`, `caption`), visible `focus-visible` outlines, 44px touch targets (`min-h-touch`) on mobile controls, keyboard Escape dismissal for drawer/menu/dialogs, and `role="status"` / `role="alert"` announcements for loading, errors, and toasts.
4. **Data Flow:** Server Components call services directly (e.g. `getAdminDashboardData(supabase)`), never internal `/api/*` fetches. Client-side refreshes and mutations call explicit `/api/admin/*` endpoints with `cache: "no-store"`.
5. **Security & Cache:** Every `/admin` and `/api/admin/*` response must carry private no-cache headers (`Cache-Control: private, no-store, no-cache, must-revalidate`, `Vary: Cookie`) and verify active `super_admin` access server-side.
