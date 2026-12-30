---
name: api-development
description: Future Phase 2 guide for Next.js App Router Route Handlers, Zod validation, typed responses, and secure service functions. Documentation-only during Phase 1.
---

# API Development (Phase 2 — Future)

## Purpose

Define standards for future backend endpoints inside Next.js App Router (`app/api/.../route.ts`).

## When to Use

- Only during **Phase 2 (Dynamic Backend Integration)** when an HTTP boundary is genuinely needed.
- **Do NOT create unnecessary APIs during Phase 1 (Static Website).**

## Required Reference Documents

- `AGENTS.md`
- `docs/ARCHITECTURE.md`

## Step-by-Step Workflow (Phase 2)

1. Place business logic in `services/` so Server Components call services directly without HTTP self-fetching.
2. Create `app/api/<resource>/route.ts` only for client-initiated mutations, webhooks, or external integrations.
3. Validate incoming payloads with Zod schemas in `lib/validations/`.
4. Return typed JSON responses with explicit HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `500`).
5. Enforce authentication and authorization on all admin endpoints.
6. Keep error messages safe (no stack traces or secrets leaked).

## Mandatory Constraints

- No separate Express.js or NestJS server.
- No server-only secrets prefixed with `NEXT_PUBLIC_`.

## Validation Checklist (Phase 2)

- [ ] Request body/query validated with Zod.
- [ ] Auth and role checks enforced before mutation.
- [ ] Typed error and success responses tested.

## Expected Output

Secure, well-typed Next.js Route Handler delegating business logic to `services/`.

## Prohibited Practices

- Creating placeholder production APIs returning fake data in Phase 1.
- Trusting unvalidated client input or leaking service-role keys.
