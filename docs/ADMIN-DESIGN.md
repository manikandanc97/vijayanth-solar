# Admin CMS & Unified Design System Reference — Vidhyan Cosmic Powers

Canonical design specification for the protected `/admin` CMS workspace and its unified integration with the public Vidhyan Cosmic Powers design system (`docs/DESIGN.md`, `app/globals.css`, `styles/patterns.css`).

> **One application. One brand identity. One unified design system.**  
> The public website defines the visual identity. Shadcn/UI-compatible primitives in `components/ui/` provide accessible, reusable foundations mapped directly to existing brand tokens—never the default black-and-white Shadcn/UI theme.

## 1. Visual Identity & Semantic Theme Variable Mapping

All semantic Shadcn/UI variables are mapped inside `@theme` in `app/globals.css` directly to existing brand tokens:

| Shadcn/UI Token                    | Mapped Brand Token              | Value     | Usage                                    |
| :--------------------------------- | :------------------------------ | :-------- | :--------------------------------------- |
| `--color-background`               | `var(--color-cream)`            | `#f8f4e8` | Workspace canvas                         |
| `--color-foreground`               | `var(--color-forest)`           | `#174d35` | Headings, values, primary text           |
| `--color-card` / `--color-popover` | `var(--color-surface-white)`    | `#ffffff` | Cards, topbar, tables, dialogs, popovers |
| `--color-primary`                  | `var(--color-forest)`           | `#174d35` | Primary surfaces, forest buttons, icons  |
| `--color-primary-foreground`       | `var(--color-cream)`            | `#f8f4e8` | Text/icons on primary surfaces           |
| `--color-secondary`                | `var(--color-muted)`            | `#efe9d8` | Subtle surface accents, archived badges  |
| `--color-muted-foreground`         | `var(--color-text-secondary)`   | `#335244` | Descriptions, metadata, table headers    |
| `--color-accent`                   | `var(--color-coral)`            | `#ff7867` | Brand coral accent                       |
| `--color-accent-foreground`        | `var(--color-dark)`             | `#17392a` | High-contrast ink on coral               |
| `--color-destructive`              | `var(--color-error)`            | `#b91c1c` | Destructive buttons & error alerts       |
| `--color-border` / `--color-input` | `var(--color-subtle)`           | `#d9d4c5` | Hairlines, cards, input borders          |
| `--color-ring`                     | `var(--color-coral-accessible)` | `#b53d2f` | Keyboard focus ring                      |
| `--color-sidebar`                  | `var(--color-forest)`           | `#174d35` | Fixed desktop sidebar & mobile drawer    |
| `--color-sidebar-accent`           | `var(--color-sidebar-active)`   | `#215f44` | Active navigation item                   |
| `--color-sidebar-border`           | `var(--color-border-dark)`      | `#25503d` | Sidebar separators                       |

### Status Surface Tokens

- **Published / Active / Resolved:** `bg-success-surface` (`#dcfce7`) + `text-success` (`#15803d`)
- **Draft / In Progress / Pending:** `bg-warning-surface` (`#fef3c7`) + `text-warning` (`#92400e`)
- **Archived / Inactive:** `bg-muted` (`#efe9d8`) + `text-text-secondary` (`#335244`)
- **Info / New Enquiry:** `bg-info-surface` (`#dbeafe`) + `text-info` (`#1e40af`)
- **Error / Destructive:** `bg-error-surface` (`#fee2e2`) + `text-error` (`#b91c1c`)

## 2. Buttons & Interaction Consistency

All public and admin buttons reuse `components/ui/button.tsx`:

- **Shared geometry:** `rounded-button`, `text-button`, `h-button` (`48px`) default, `min-h-touch` (`44px`) compact `sm`, `focus-visible:outline-focus-ring`, disabled opacity.
- **Hover behavior:** Primary variants (`coral`, `coral-accessible`, `forest`, `outline`, `outline-light`, `light`, `destructive`) share the cursor-aware `.btn-sunex` circular ripple transition defined in `styles/patterns.css`. `ghost` uses restrained surface feedback (`hover:bg-muted active:bg-subtle/60`) for compact chrome controls.
- **Icon standard:** Actionable `<Button>` instances enforce a contextual `lucide-react` icon (or approved custom icon on public pages) via `leadingIcon`/`trailingIcon` or icon inside `asChild`.

## 3. Unified UI Primitives (`components/ui/`)

Strictly styled with named Tailwind v4 tokens—zero arbitrary values, zero arbitrary variants, zero inline `style={{}}`, and zero hardcoded hex colors (verified by `npm run check:design`):

- **`card.tsx`**: `Card` (`variant="default" | "flat" | "muted" | "cream" | "dark"`, `padding="default" | "compact" | "none"`), `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
- **`alert-dialog.tsx`**: `@radix-ui/react-alert-dialog` wrapper for destructive confirmations (`AlertDialog`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogFooter`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogAction`, `AlertDialogCancel`).
- **`alert.tsx`**: Semantic callouts (`default`, `info`, `success`, `warning`, `destructive`) with `AlertTitle` and `AlertDescription`.
- **`tooltip.tsx`**: `@radix-ui/react-tooltip` wrapper (`TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent`).
- **`separator.tsx`**: `@radix-ui/react-separator` wrapper.
- **`progress.tsx`**: Zero-inline-style accessible SVG progress bar (`role="progressbar"`) supporting single or segmented `success`/`warning`/`info`/`forest`/`coral` bars.
- **`skeleton.tsx`**: `Skeleton` loading placeholder.
- **`empty.tsx`**: `Empty`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription`, `EmptyContent`.
- **Existing retained primitives:** `button.tsx`, `icon-button.tsx`, `badge.tsx`, `status-badge.tsx`, `dialog.tsx`, `select.tsx`, `input.tsx`, `textarea.tsx`, `accordion.tsx`, `form-field.tsx`.

## 4. Shared CMS Components (`components/admin/`)

All shared components are re-exported from `components/admin/index.ts` and compose the unified `components/ui/` primitives:

| Component            | File                    | Foundation                              | Responsibility                                                 |
| :------------------- | :---------------------- | :-------------------------------------- | :------------------------------------------------------------- |
| `AdminShell`         | `admin-shell.tsx`       | `TooltipProvider`, `AdminToastProvider` | Sidebar collapse, mobile drawer, tooltips, toast notifications |
| `AdminSidebar`       | `admin-sidebar.tsx`     | Radix `Dialog` (mobile)                 | Fixed Forest Green sidebar + mobile drawer + Logout            |
| `AdminTopbar`        | `admin-topbar.tsx`      | Brand tokens                            | Sticky white topbar, page title, View Website, account menu    |
| `AdminPageHeader`    | `admin-page-header.tsx` | `Separator`                             | Breadcrumbs, compact Manrope title, description, actions       |
| `FormSection`        | `form-section.tsx`      | `Card`, `Separator`                     | Bordered card grouping form fields in a responsive grid        |
| `ConfirmDialog`      | `confirm-dialog.tsx`    | `AlertDialog`, `Button` (`destructive`) | Accessible destructive/sensitive confirmation modal            |
| `EmptyState`         | `empty-state.tsx`       | `Empty` suite                           | Dashed zero-data guidance with optional action                 |
| `ErrorState`         | `error-state.tsx`       | `Alert` (`destructive`), `Button`       | Accessible `role="alert"` recovery panel                       |
| `LoadingSkeleton`    | `loading-skeleton.tsx`  | `Skeleton`                              | `StatCardSkeleton`, `TableSkeleton`, `DashboardSkeleton`       |
| `AdminDataTable`     | `admin-data-table.tsx`  | Brand table styles                      | Typed responsive table with loading/error/empty states         |
| `StatusBadge`        | `status-badge.tsx`      | `cva`                                   | Semantic pills for publishing & enquiry states                 |
| `AdminToastProvider` | `toast.tsx`             | Live-region context                     | Non-blocking success/error/warning/info toasts                 |

## 5. Dashboard Components (`components/admin/dashboard/`)

- `DashboardKpiCard`: `Card` (`variant="flat" padding="compact"`) + segmented `Progress` bar for published/draft ratios.
- `ContentPublishingOverview`: `Card` + accessible real-data SVG donut chart (zero fabricated metrics, zero unnecessary chart animations) + `EmptyState` for zero-data.
- `NeedsAttentionPanel`: `Card` + semantic counters + `EmptyState` when all clear.
- `DashboardQuickActions`: Responsive grid of `Card`-styled action links.
- `RecentContentCard`: `Card` + responsive mobile rows with `Tooltip`-wrapped icon-only Edit trigger + compact desktop table.
- `RecentActivityTimeline`: `Card` + semantic audit action icons + `EmptyState`.

## 6. Layout, Typography & Guardrails

- **Route isolation:** Protected routes live under `app/admin/(protected)/`. `/admin/login` stays outside `(protected)` and reuses `Card`, `Alert`, `Skeleton`, `Input`, and `Button` (`variant="coral"`).
- **Typography:** `font-display` (`Manrope`) for page/section/card titles and tabular KPIs; `font-sans` (`Inter`) for body, forms, tables, labels, and badges (`text-supporting` / `text-xs`).
- **Responsive breakpoints:** Verified without horizontal overflow across mobile, tablet, and desktop. Tables scroll inside `overflow-x-auto`. Touch targets use `min-h-touch` (`44px`).
- **Strict enforcement:** Run `npm run check` (`check:design`, `typecheck`, `lint`, `format:check`) and `npm run build` before completion.
- **Security & data boundaries:** Preserve existing Supabase auth, RLS policies, API routes, private `no-store` caching, and audit logging. Never fabricate dashboard metrics.
