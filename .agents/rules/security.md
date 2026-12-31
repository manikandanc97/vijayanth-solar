---
trigger: always_on
description: Security, environment variable, and privacy rules for Phase 1 and future phases.
---

# Security Rules

- Never commit `.env` files or secrets; only `.env.example` with blank/commented placeholders is tracked.
- Never prefix server-only secrets (e.g., optional `SUPABASE_SECRET_KEY` or legacy `SUPABASE_SERVICE_ROLE_KEY`) with `NEXT_PUBLIC_`.
- Use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for SSR/browser Supabase clients; never print, overwrite, or expose real credentials.
- Use verified auth claims (`getClaims()` / `getUser()`), never `getSession()`, for authorization. Never trust client-controlled roles or proxy-only checks as a replacement for API authorization and RLS.
- Never publicly cache authenticated, admin, or private responses (`Cache-Control: private, no-store`).
- Validate all user inputs with Zod schemas (`lib/validations/`).
- In the WhatsApp enquiry flow (`lib/utils/whatsapp.ts`), never invent a fallback phone number, never claim a message was sent just because WhatsApp opened, and never store personal enquiry data in `localStorage` or logs.
- Do not introduce `dangerouslySetInnerHTML` unless content is strictly sanitized and approved.
- For future APIs and Supabase integration, enforce server-side authentication, authorization, and Row Level Security.
