import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
] as const;

test.describe("Blogs & Insights Pages", () => {
  test("listing page renders hero, heading, filters, and 4 balanced cards", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/blogs");

    await expect(
      page.getByRole("heading", { level: 1, name: "Blogs & Insights." }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Breadcrumb" }),
    ).toBeVisible();
    await expect(
      page.locator("#blogs-listing").getByText("NEWS & INSIGHTS."),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: /Beyond Energy\. Towards Tomorrow\./i,
      }),
    ).toBeVisible();

    const cards = page.locator("#blogs-listing article");
    await expect(cards).toHaveCount(4);

    // Filter by Solar Energy
    await page.getByRole("button", { name: "Solar Energy" }).click();
    await expect(cards).toHaveCount(1);
    await expect(
      page.getByRole("heading", {
        level: 3,
        name: "The Future of Solar Power in India",
      }),
    ).toBeVisible();

    // Filter by Sustainability
    await page.getByRole("button", { name: "Sustainability" }).click();
    await expect(cards).toHaveCount(1);
    await expect(
      page.getByRole("heading", {
        level: 3,
        name: "Building a Sustainable Future Through Clean Energy",
      }),
    ).toBeVisible();

    // Reset to All
    await page.getByRole("button", { name: "All" }).click();
    await expect(cards).toHaveCount(4);

    // Verify all images decoded
    const images = page.locator("#blogs-listing img");
    const count = await images.count();
    expect(count).toBe(4);
    for (let i = 0; i < count; i++) {
      await expect
        .poll(() =>
          images.nth(i).evaluate((el: HTMLImageElement) => el.naturalWidth),
        )
        .toBeGreaterThan(0);
    }

    expect(errors).toEqual([]);
  });

  test("navigates to detail page, shows related articles, and handles back link", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/blogs");

    await page
      .locator("#blogs-listing article")
      .first()
      .getByRole("link", { name: "Read Article" })
      .click();

    await expect(page).toHaveURL("/blogs/future-of-solar-power-in-india");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "The Future of Solar Power in India",
      }),
    ).toBeVisible();

    // Exactly 3 related articles below the article body
    const relatedCards = page.locator(
      'section[aria-labelledby="related-articles-heading"] article',
    );
    await expect(relatedCards).toHaveCount(3);

    // Back to All Insights link works
    await page.getByRole("link", { name: "Back to All Insights" }).click();
    await expect(page).toHaveURL("/blogs");
  });

  test("renders not-found page for invalid article slug", async ({ page }) => {
    await page.goto("/blogs/non-existent-article-slug");
    await expect(
      page.getByRole("heading", { level: 1, name: /Page not found/i }),
    ).toBeVisible();
  });

  test("has no horizontal overflow or axe WCAG 2.2 AA violations across viewports", async ({
    page,
  }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      await page.goto("/blogs");
      await page.waitForTimeout(1500);
      const listOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(listOverflow, `Overflow on /blogs at ${vp.name}`).toBe(false);

      const listAxe = await new AxeBuilder({ page })
        .include("#blogs-listing")
        .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
        .analyze();
      expect(listAxe.violations, `Axe /blogs at ${vp.name}`).toEqual([]);

      await page.goto("/blogs/understanding-wind-energy-infrastructure");
      await page.waitForTimeout(1500);
      const detailOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(detailOverflow, `Overflow on /blogs/[slug] at ${vp.name}`).toBe(
        false,
      );

      const detailAxe = await new AxeBuilder({ page })
        .include('section[aria-label="Article content"]')
        .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
        .analyze();
      expect(detailAxe.violations, `Axe /blogs/[slug] at ${vp.name}`).toEqual(
        [],
      );
    }
  });
});
