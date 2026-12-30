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

test.describe("Hero Banner", () => {
  test("renders approved hero content, image, and CTAs with no console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const hero = page.locator("#home");
    await expect(hero).toBeVisible();

    await expect(hero.getByText("Powering a Sustainable Future")).toBeVisible();
    await expect(
      hero.getByRole("heading", {
        level: 1,
        name: "Powering Progress. Naturally.",
      }),
    ).toBeVisible();
    await expect(
      hero.getByText(/Advancing a cleaner energy future through solar power/i),
    ).toBeVisible();

    const primaryCta = hero.getByRole("link", {
      name: "Explore Our Businesses",
    });
    const secondaryCta = hero.getByRole("link", { name: "View Projects" });
    await expect(primaryCta).toBeVisible();
    await expect(primaryCta).toHaveAttribute("href", "#businesses");
    await expect(secondaryCta).toBeVisible();
    await expect(secondaryCta).toHaveAttribute("href", "#projects");

    // Verify background image loaded cleanly with non-zero dimensions
    const heroImg = hero.locator("img");
    await expect(heroImg).toBeVisible();
    const loaded = await heroImg.evaluate((img: HTMLImageElement) => ({
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    }));
    expect(loaded.complete).toBe(true);
    expect(loaded.naturalWidth).toBeGreaterThan(0);
    expect(loaded.naturalHeight).toBeGreaterThan(0);

    // Verify floating header overlays hero without overlapping the eyebrow/heading
    const headerBox = await page.locator("header").boundingBox();
    const eyebrowBox = await hero
      .getByText("Powering a Sustainable Future")
      .boundingBox();
    expect(headerBox).not.toBeNull();
    expect(eyebrowBox).not.toBeNull();
    expect(eyebrowBox!.y).toBeGreaterThan(headerBox!.y + headerBox!.height);

    expect(errors).toEqual([]);
  });

  test("has no horizontal overflow across all target viewports", async ({
    page,
  }) => {
    await page.goto("/");
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(
        false,
      );
    }
  });

  test("passes axe accessibility checks on hero page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
