---
description: Run browser-based visual, responsive, overflow, and accessibility QA against approved Stitch designs.
---

# Visual QA Workflow

1. Read `docs/DESIGN-QA.md` and confirm the approved reference assets and Playwright/browser environment are available.
2. Start or connect to the local app (`http://localhost:3000`).
3. Run `npm run test:e2e` if Playwright browsers are installed; otherwise report the exact missing dependency blocker.
4. Inspect desktop (`1440px`, `1280px`, `1024px`, `1920px`), tablet (`768px`), and mobile (`390px`, `320px`) views.
5. Verify typography (Manrope/Inter), palette, spacing, border radius, icons, and zero horizontal overflow.
6. Test interactive controls (navigation, accordion, form validation, WhatsApp link formatting).
7. Report actual findings honestly without fabricating results.
