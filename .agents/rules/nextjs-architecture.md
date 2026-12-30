---
trigger: always_on
description: Next.js 16 App Router architecture, Server/Client boundaries, and data-access rules.
---

# Next.js Architecture

- Use the App Router (`app/`). Default every component to a Server Component.
- Add `"use client"` only at the smallest leaf component that needs React state, event handlers, browser APIs, or interactive Radix primitives.
- Never configure `output: "export"` — future phases require server-side features and Route Handlers.
- Read static business content through `services/content.service.ts` rather than importing `content/*` directly inside pages.
- Never fetch the app's own API routes from Server Components.
- Use `next/image`, `next/link`, `next/font/google`, and Next.js Metadata APIs. Keep `robots.index` controlled by `NEXT_PUBLIC_ALLOW_INDEXING`.
- Read relevant guides in `node_modules/next/dist/docs/` before using new Next.js 16 APIs.
