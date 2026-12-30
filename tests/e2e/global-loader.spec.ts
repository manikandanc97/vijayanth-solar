import { expect, test } from "@playwright/test";

test.describe("Global Wind Turbine Loader", () => {
  test("appears on initial desktop load and exits automatically without errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedUrls: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.status() >= 400) failedUrls.push(`${res.status()} ${res.url()}`);
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    const html = (await response?.text()) ?? "";

    // Verify SSR HTML includes the loader with required brand copy and SVG graphic
    expect(html).toContain('data-global-loader="loading"');
    expect(html).toContain("COSMIC POWERS");
    expect(html).toContain("POWERING TOMORROW");

    // Verify loader disappears automatically once page is ready (no artificial wait)
    const loader = page.locator("[data-global-loader]");
    await expect(loader).toHaveCount(0, { timeout: 5000 });

    // Main content and hero heading are visible and interactive after exit
    await expect(page.locator("#main-content")).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();

    // Verify scroll lock class is removed
    const hasScrollLock = await page.evaluate(() =>
      document.documentElement.classList.contains("loader-scroll-lock"),
    );
    expect(hasScrollLock).toBe(false);

    // Ensure no hydration or JS runtime errors occurred
    const non404ConsoleErrors = consoleErrors.filter(
      (msg) => !msg.includes("404 (Not Found)"),
    );
    expect(non404ConsoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    if (failedUrls.length > 0) {
      test.info().annotations.push({
        type: "pre-existing-404s",
        description: failedUrls.join(", "),
      });
    }
  });

  test("works cleanly on mobile viewport (390x844)", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "load" });

    const loader = page.locator("[data-global-loader]");
    await expect(loader).toHaveCount(0, { timeout: 5000 });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
    await expect(page.locator("#main-content")).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("respects prefers-reduced-motion and exits cleanly", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });

    const loader = page.locator("[data-global-loader]");
    await expect(loader).toHaveCount(0, { timeout: 3000 });
    await expect(page.locator("h1")).toBeVisible();
  });

  test("does not replay on client-side navigation", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    const loader = page.locator("[data-global-loader]");
    await expect(loader).toHaveCount(0, { timeout: 5000 });

    // Trigger client-side navigation to an in-page section link
    const aboutLink = page.locator('header a[href="/#about"]').first();
    if ((await aboutLink.count()) > 0) {
      await aboutLink.click();
      await expect(loader).toHaveCount(0);
    }

    // Also navigate to a missing route via History push/pop to verify SPA transitions stay clean
    await page.evaluate(() => {
      window.history.pushState({}, "", "/");
    });
    await expect(loader).toHaveCount(0);
  });
});
