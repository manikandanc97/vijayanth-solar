---
name: seo-performance
description: Maintain Next.js SEO metadata, image/font optimization, and Core Web Vitals performance. Use when adding pages, images, fonts, sitemaps, or reviewing bundle size.
---

# SEO & Performance

## Purpose

Keep pages fast, search-ready once approved for launch, and free of unverified metadata or layout shifts.

## When to Use

- Adding new routes, metadata, Open Graph tags, sitemap, or robots rules.
- Optimizing images, fonts, and client bundle size.

## Required Reference Documents

- `AGENTS.md`
- `docs/ARCHITECTURE.md`
- `config/site.ts`

## Step-by-Step Workflow

1. Configure page-specific `title` and `description` via Next.js Metadata API.
2. Read canonical URL and indexing flag from `config/site.ts` (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ALLOW_INDEXING`).
3. Keep `robots.index` set to `false` until production launch approval.
4. Use `next/image` with explicit dimensions or aspect framing, `priority` only for the hero LCP asset, and lazy loading below the fold.
5. Use `next/font/google` (`Manrope`, `Inter`) with `display: "swap"`.
6. Minimize `"use client"` JavaScript sent to the browser.

## Mandatory Constraints

- No hardcoded unverified production domain.
- No fake reviews, ratings, addresses, or JSON-LD structured data.

## Validation Checklist

- [ ] Unique page `<title>` and meta description.
- [ ] Single `<h1>` and logical heading outline.
- [ ] Staging deployments blocked from indexing.
- [ ] Zero unnecessary third-party scripts.

## Expected Output

Fast, statically renderable page with accurate, verified metadata.

## Prohibited Practices

- Adding unverified structured data or testimonials.
- Loading remote random image URLs in production components.
- Marking below-the-fold images with `priority`.
