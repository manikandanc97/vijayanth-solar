import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "small-mobile", width: 320, height: 640 },
  { name: "design-mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "small-desktop", width: 1024, height: 768 },
  { name: "desktop", width: 1280, height: 800 },
  { name: "design-desktop", width: 1440, height: 900 },
  { name: "large-desktop", width: 1920, height: 1080 },
];

test.describe("About Our Company Section", () => {
  test("renders approved content, collage images, badge, features, and CTAs with no console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const about = page.locator("#about");
    await expect(about).toBeVisible();
    await about.scrollIntoViewIfNeeded();

    await expect(about.getByText("About Our Company")).toBeVisible();
    await expect(
      about.getByRole("heading", {
        level: 2,
        name: /Building a cleaner tomorrow through renewable energy\./i,
      }),
    ).toBeVisible();
    await expect(about.getByText("03")).toBeVisible();
    await expect(
      about.getByText("Renewable Energy Business Areas"),
    ).toBeVisible();
    await expect(
      about.getByRole("heading", {
        level: 3,
        name: "Renewable Energy Infrastructure",
      }),
    ).toBeVisible();
    await expect(
      about.getByRole("heading", {
        level: 3,
        name: "Business-Focused Power Solutions",
      }),
    ).toBeVisible();

    const circularBadge = about.getByRole("link", {
      name: "Explore our renewable energy business areas",
    });
    const primaryCta = about.getByRole("link", { name: "More About Us" });
    const secondaryCta = about.getByRole("link", {
      name: "Explore Our Businesses",
    });
    await expect(circularBadge).toBeVisible();
    await expect(circularBadge).toHaveAttribute("href", "#businesses");
    await expect(primaryCta).toBeVisible();
    await expect(primaryCta).toHaveAttribute("href", "/about");
    await expect(secondaryCta).toBeVisible();
    await expect(secondaryCta).toHaveAttribute("href", "#businesses");

    // Verify all 3 About photographs loaded with non-zero dimensions
    const imgs = about.locator("img");
    await expect(imgs).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      const img = imgs.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      const loaded = await img.evaluate((el: HTMLImageElement) => ({
        complete: el.complete,
        naturalWidth: el.naturalWidth,
        naturalHeight: el.naturalHeight,
      }));
      expect(loaded.complete, `Image ${i} did not finish loading`).toBe(true);
      expect(loaded.naturalWidth, `Image ${i} naturalWidth`).toBeGreaterThan(0);
      expect(loaded.naturalHeight, `Image ${i} naturalHeight`).toBeGreaterThan(
        0,
      );
    }

    expect(errors).toEqual([]);
  });

  test("has no horizontal overflow across all target viewports", async ({
    page,
  }) => {
    await page.goto("/");
    const about = page.locator("#about");
    await about.scrollIntoViewIfNeeded();

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await about.scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(
        false,
      );
    }
  });

  test("passes axe WCAG 2.2 AA accessibility checks on About section", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#about").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const results = await new AxeBuilder({ page })
      .include("#about")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
