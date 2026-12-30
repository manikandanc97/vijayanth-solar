# Architecture — Vidhyan Cosmic Powers (Vijayanth Solar)

## 1. Development Phases

1. **Phase 1 — Static Corporate Website (Current):** Next.js App Router, TypeScript, Tailwind CSS v4, local typed static content (`content/`), server-side service boundary (`services/content.service.ts`), responsive UI, interactive frontend controls, and URL-encoded WhatsApp enquiry workflow. No Supabase credentials or live database required.
2. **Phase 2 — Dynamic Backend Integration (Future):** Next.js App Router Route Handlers (`app/api/.../route.ts`), server-side services, Supabase PostgreSQL, Supabase Storage, Supabase Auth, Zod validation, and Row Level Security. No separate Express/NestJS backend.
3. **Phase 3 — Admin CMS Dashboard (Future):** Manage company info, homepage content, business categories, project records, galleries, capacity metrics, contact settings, social links, navigation, SEO, and section ordering/visibility.

## 2. Folder Structure

The workspace retains the existing root `app/` directory created by `create-next-app` and maps `@/*` → `./*`:

```text
app/                # App Router pages, layout.tsx, globals.css
components/
  ui/               # Reusable accessible primitives (Button, Card, Input, Dialog, etc.)
  layout/           # Container, Section, SectionHeading (Header/Footer added next)
  sections/home/    # Approved Google Stitch homepage sections (pending)
  icons/            # Custom branded renewable energy SVG icons
  patterns/         # SolarGridPattern, FooterWatermark
config/             # Site config, env-driven SEO flags, navigation structure
content/            # Phase 1 typed local static content (placeholders marked)
lib/
  utils/            # cn() with custom tailwind-merge, WhatsApp URL builder
  validations/      # Zod schemas (enquirySchema)
services/           # Data-access boundary (content.service.ts)
styles/             # Central semantic CSS patterns & reduced-motion rules
types/              # Shared TypeScript interfaces
public/             # Static assets (brand, images, icons, patterns)
docs/               # Canonical engineering & design documentation
scripts/            # check-design-rules.mjs AST validator
tests/e2e/          # Playwright responsive & accessibility smoke tests
```

## 3. Next.js 16 Rendering & Boundaries

- **Installed Versions:** Next.js `16.5.3` (`cacheComponents: true`, `partialPrefetching: true`, Turbopack), React `19.3.1`, TypeScript `^5`, Tailwind CSS `4.3.3` via `@tailwindcss/turbopack`.
- **Server Components by Default:** All pages and layout wrappers remain Server Components.
- **Minimal Client Boundaries:** Add `"use client"` only to interactive leaves (`select.tsx`, `dialog.tsx`, `accordion.tsx`, future mobile nav, business accordion, enquiry form).
- **No `output: "export"`:** Preserves full compatibility with future Route Handlers, Server Actions, and dynamic CMS rendering.

## 4. Static Content & WhatsApp Enquiry Strategy

- UI components read business data via `services/content.service.ts` rather than importing `content/*` directly.
- Placeholder records are explicitly tagged (`verified: false` / `isPlaceholder: true`). Never fabricate verified client details.
- **WhatsApp Enquiry Flow (`lib/utils/whatsapp.ts`):** Validates form values with `enquirySchema` (`lib/validations/enquiry.ts`), formats a readable message, and builds a `https://wa.me/<number>?text=...` URL only when `NEXT_PUBLIC_WHATSAPP_NUMBER` is configured. Never claims a message was sent simply because WhatsApp opened, and never stores enquiry data in `localStorage`.

## 5. Future Phase 2 API & Supabase Integration

Deferred dependencies (do not install until Phase 2): `@supabase/supabase-js`, `@supabase/ssr`.

Example future Route Handlers (only create where HTTP boundaries are needed):

- `/api/company`, `/api/businesses`, `/api/projects`, `/api/enquiries`
- `/api/admin/projects`, `/api/admin/settings`

Security requirements for Phase 2+:

- Enable Row Level Security (RLS) on every table.
- Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-only (never `NEXT_PUBLIC_`).
- Restrict public reads to `published = true`; require verified admin auth for writes and storage uploads.
- Keep migrations version-controlled and generate TypeScript database types.
