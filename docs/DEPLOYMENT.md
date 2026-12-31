# Deployment Guide — Vidhyan Cosmic Powers

**Phase:** Phase 2 — Step 18 (Private Demo Deployment Preparation)  
**Hosting Target:** Vercel (Next.js `16.5.3` App Router, Turbopack)  
**Backend:** Supabase PostgreSQL, Storage, Auth & RLS (`pabyrujoicexccwlgsff`)

> **CRITICAL:** `NEXT_PUBLIC_ALLOW_INDEXING=false` and `X-Robots-Tag: noindex, nofollow` are **not** access control. Any private client demo deployment on Vercel **must** be gated behind real platform-level authentication (Vercel Deployment Protection / Password Protection / SSO).

---

## 1. Environment Variables Matrix

Configure these in **Vercel Project Settings → Environment Variables**. Never commit `.env.local` or paste secret values into documentation, logs, or client-prefixed (`NEXT_PUBLIC_`) variables.

| Variable                               | Exposure                     | Private Demo (Preview)                  | Production                                                               | Purpose                                                                                                                                                                      |
| -------------------------------------- | ---------------------------- | --------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | Public                       | `https://<your-demo-domain>.vercel.app` | `https://<verified-production-domain>`                                   | Canonical site origin for metadata (`metadataBase`) and `assertSameOrigin` allowlist.                                                                                        |
| `NEXT_PUBLIC_ALLOW_INDEXING`           | Public                       | `false`                                 | `false` until client launch approval (`true` only after launch sign-off) | Controls `robots` metadata and `X-Robots-Tag: noindex, nofollow` response header.                                                                                            |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`          | Public                       | _(blank until verified)_                | Verified E.164 WhatsApp number                                           | Optional build-time WhatsApp number; runtime settings are managed in `/admin/settings`.                                                                                      |
| `NEXT_PUBLIC_SUPABASE_URL`             | Public                       | `https://<project-ref>.supabase.co`     | `https://<project-ref>.supabase.co`                                      | Supabase project URL. Also used by `next.config.ts` to strictly lock `images.remotePatterns`.                                                                                |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public                       | Project publishable key                 | Project publishable key                                                  | Browser/SSR client key (safe under RLS).                                                                                                                                     |
| `SUPABASE_SECRET_KEY`                  | **Server-only**              | Project secret / service-role key       | Project secret / service-role key                                        | Narrowly scoped to validated public enquiry inserts (`POST /api/enquiries`) and durable login rate limiting (`public.login_attempts`). **Never** prefix with `NEXT_PUBLIC_`. |
| `ADMIN_LOGIN_EMAIL`                    | **Server-only**              | Single-owner admin Auth email           | Single-owner admin Auth email                                            | Maps the admin login username to its internal Supabase Auth email.                                                                                                           |
| `ADMIN_LOGIN_USERNAME`                 | **Server-only** _(optional)_ | `admin` (default)                       | `admin` (default)                                                        | Overrides the single-owner login username if desired.                                                                                                                        |
| `ENABLE_DEMO_PREVIEW`                  | **Server-only**              | `true`                                  | `false` (or omit)                                                        | Controls isolated sample projects & capacity preview values when no verified projects are published. **Never** prefix with `NEXT_PUBLIC_`.                                   |

---

## 2. Private Demo vs Production Separation

### Private Client Demo Environment (`Preview`)

- `NEXT_PUBLIC_ALLOW_INDEXING=false`
- `ENABLE_DEMO_PREVIEW=true`
- **Mandatory:** Enable **Vercel Deployment Protection** (Standard Protection or Password Protection) on the Preview / Demo deployment so unauthenticated internet traffic and crawlers cannot access the site or demo data.
- Sample projects and capacity values stay labeled with preview disclaimers; unverified placeholder reviews remain `draft` and hidden publicly.

### Production Environment (`Production`)

- `ENABLE_DEMO_PREVIEW=false` (strictly disabled; never prefix with `NEXT_PUBLIC_`).
- `NEXT_PUBLIC_ALLOW_INDEXING=false` until **all** verified company details, contact info, real project portfolio, owned photography, verified reviews, legal pages, and production domain are approved.
- Rotate the single-owner admin account password to a strong unique password before production launch.

---

## 3. Next.js & Security Configuration (`next.config.ts`)

- **Supabase Remote Images (`images.remotePatterns`):** Dynamically derived from `NEXT_PUBLIC_SUPABASE_URL` and strictly restricted to `https://<configured-project-hostname>/storage/v1/object/public/public-media/**`. Wildcard `**.supabase.co` patterns are disallowed.
- **Security Headers:** Applied to `/:path*`:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `X-Robots-Tag: noindex, nofollow` whenever `NEXT_PUBLIC_ALLOW_INDEXING !== "true"`
- **Same-Origin CSRF Protection (`lib/api/security.ts`):** Validates `Origin` (or `Referer` fallback) against the request origin, `X-Forwarded-Host` / `X-Forwarded-Proto` (set by Vercel's edge proxy for both preview and custom domains), `Host`, and `NEXT_PUBLIC_SITE_URL`. Cross-origin mutating requests to auth and `/api/admin/*` endpoints return `403`.
- **Cache Components & Private No-Cache:** `cacheComponents: true` and `partialPrefetching: true` remain enabled for public pages; `proxy.ts` and `applyPrivateNoCacheHeaders` ensure `/admin/*` and `/api/admin/*` always return `Cache-Control: private, no-store, no-cache, must-revalidate` and `Vary: Cookie`.

---

## 4. Database Security & Durable Rate Limiting

Before deploying to Vercel:

1. **Durable rate limiting migration applied (`supabase/migrations/20261231000006_login_rate_limits.sql`):**
   Verified live on `pabyrujoicexccwlgsff` (`service_role` HTTP 200, `publishable`/`anon` HTTP 401). Stores SHA-256 hashed rate keys only, reserves attempts atomically before counting to block concurrent brute-force races, and **fails closed with HTTP `503`** in deployment (`NODE_ENV === "production"` or Vercel) or on any database error — it does **not** silently fall back to per-instance memory.
2. **Single-owner admin password rotated** via the Supabase Auth Admin API (preserving user ID, email, and active `super_admin` role). Store the rotated password in a password manager and remove any local handoff file.
3. **Verify public registration is disabled** in **Supabase Dashboard → Authentication → Sign In / Providers → Email** ("Enable sign ups" OFF).
4. **Verify RLS policies** remain enabled on all tables (including `enquiries` and `login_attempts`).

---

## 5. Exact Vercel Deployment Instructions

_(Do **not** deploy publicly or disable access protection until approved.)_

1. Confirm clean local verification:
   ```bash
   npm run check:supabase
   npm run check
   npm run build
   ```
2. Push the approved deployment commit to the private Git repository (after explicit approval).
3. In **Vercel → Add New Project**, import the repository:
   - Framework Preset: **Next.js** (auto-detected)
   - Build Command: `npm run build`
   - Install Command: `npm install`
   - Output Directory: _(default `.next`)_
4. Add the environment variables from **Section 1** separately for **Preview (Private Demo)** and **Production**.
5. Before sharing the demo URL, go to **Vercel Project Settings → Deployment Protection** and enable **Password Protection** or **Vercel Authentication (SSO)** for the Preview/Demo environment.
6. Trigger a deployment, then run the post-deploy smoke checklist:
   - `/` loads cleanly with Supabase images from `public-media`.
   - `/admin` redirects unauthenticated requests to `/admin/login` with `Cache-Control: private, no-store`.
   - `/api/admin/dashboard` returns `401` with `Cache-Control: private, no-store`.
   - Cross-origin `POST /api/admin/auth/login` returns `403`.
   - Authenticated login succeeds over HTTPS, cookies are `SameSite=Lax` (and `Secure` over HTTPS; note `@supabase/ssr` defaults to `HttpOnly: false` unless explicitly overridden).
   - Admin edit reflects on the public route immediately without rebuilding.
   - Public enquiry submission on `/contact` persists to Supabase `enquiries` (then delete test record).
   - Confirm `X-Robots-Tag: noindex, nofollow` is present on HTTP responses while `NEXT_PUBLIC_ALLOW_INDEXING=false`.
