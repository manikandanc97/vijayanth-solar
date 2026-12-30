---
description: Run all static quality checks and the production build for the repository.
---

# Quality Check Workflow

1. Run `npm run check:design`.
2. Run `npm run typecheck`.
3. Run `npm run lint`.
4. Run `npm run format:check`.
5. Run `npm run build`.
6. Optionally run `npm run test:e2e` when Playwright browsers are available.
7. Summarize exact command exit codes and fix root causes of any failure (never suppress errors).
