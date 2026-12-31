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

test.describe("Our Businesses Section", () => {
  test("renders default Solar Plant expanded with approved content, images, and proportions", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.locator("#businesses");
    await expect(section).toBeVisible();
    await section.scrollIntoViewIfNeeded();

    await expect(section.getByText("Our Core Businesses")).toBeVisible();
    await expect(
      section.getByRole("heading", {
        level: 2,
        name: /Three energies\. One sustainable future\./i,
      }),
    ).toBeVisible();

    const solarPanel = section.locator('[data-business-panel="solar-plant"]');
    const windPanel = section.locator('[data-business-panel="wind-mill"]');
    const powerPanel = section.locator('[data-business-panel="power-sales"]');

    await expect(solarPanel).toHaveAttribute("data-active", "true");
    await expect(windPanel).toHaveAttribute("data-active", "false");
    await expect(powerPanel).toHaveAttribute("data-active", "false");

    await expect(
      solarPanel.getByRole("link", { name: "Explore Solar Plants" }),
    ).toBeVisible();

    // Check desktop panel width proportions (~61.5% active, ~19.2% each inactive)
    const solarBox = await solarPanel.boundingBox();
    const windBox = await windPanel.boundingBox();
    const powerBox = await powerPanel.boundingBox();
    expect(solarBox).not.toBeNull();
    expect(windBox).not.toBeNull();
    expect(powerBox).not.toBeNull();
    if (solarBox && windBox && powerBox) {
      const total = solarBox.width + windBox.width + powerBox.width;
      const solarRatio = solarBox.width / total;
      const windRatio = windBox.width / total;
      const powerRatio = powerBox.width / total;
      expect(solarRatio).toBeGreaterThan(0.57);
      expect(solarRatio).toBeLessThan(0.66);
      expect(windRatio).toBeGreaterThan(0.16);
      expect(windRatio).toBeLessThan(0.23);
      expect(powerRatio).toBeGreaterThan(0.16);
      expect(powerRatio).toBeLessThan(0.23);
    }

    // Verify all 3 images loaded with non-zero dimensions
    const imgs = section.locator("img");
    await expect(imgs).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      const img = imgs.nth(i);
      await expect
        .poll(
          () =>
            img.evaluate((el: HTMLImageElement) => ({
              complete: el.complete,
              naturalWidth: el.naturalWidth,
              naturalHeight: el.naturalHeight,
            })),
          { message: `Image ${i} did not finish loading` },
        )
        .toEqual({
          complete: true,
          naturalWidth: expect.any(Number),
          naturalHeight: expect.any(Number),
        });
      const loaded = await img.evaluate((el: HTMLImageElement) => ({
        naturalWidth: el.naturalWidth,
        naturalHeight: el.naturalHeight,
      }));
      expect(loaded.naturalWidth, `Image ${i} naturalWidth`).toBeGreaterThan(0);
      expect(loaded.naturalHeight, `Image ${i} naturalHeight`).toBeGreaterThan(
        0,
      );
    }

    expect(errors).toEqual([]);
  });

  test("supports click and keyboard accordion switching and progress indicators", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.locator("#businesses");
    await section.scrollIntoViewIfNeeded();

    const solarPanel = section.locator('[data-business-panel="solar-plant"]');
    const windPanel = section.locator('[data-business-panel="wind-mill"]');
    const powerPanel = section.locator('[data-business-panel="power-sales"]');
    const currentNumber = section.locator("span[aria-live]");

    await expect(currentNumber).toHaveText("01");

    // Click collapsed Wind Mill panel
    await windPanel.getByRole("button", { name: /Wind Mill/i }).click();
    await expect(windPanel).toHaveAttribute("data-active", "true");
    await expect(solarPanel).toHaveAttribute("data-active", "false");
    await expect(currentNumber).toHaveText("02");
    await expect(
      windPanel.getByRole("link", { name: "Explore Wind Energy" }),
    ).toBeVisible();

    // Click Power Sales segment button
    const powerSegment = section.getByRole("button", {
      name: "Show Power Sales",
    });
    await powerSegment.click();
    await expect(powerPanel).toHaveAttribute("data-active", "true");
    await expect(powerSegment).toHaveAttribute("aria-pressed", "true");
    await expect(currentNumber).toHaveText("03");

    // Keyboard navigation on segments: Home -> Solar Plant, ArrowRight -> Wind Mill
    await powerSegment.press("Home");
    await expect(solarPanel).toHaveAttribute("data-active", "true");
    await expect(currentNumber).toHaveText("01");

    const solarSegment = section.getByRole("button", {
      name: "Show Solar Plant",
    });
    await solarSegment.press("ArrowRight");
    await expect(windPanel).toHaveAttribute("data-active", "true");
    await expect(currentNumber).toHaveText("02");
  });

  test("auto-advances smoothly to next panel when idle", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.locator("#businesses");
    await section.scrollIntoViewIfNeeded();
    // Move pointer outside section so hover-pause does not trigger
    await page.mouse.move(10, 10);

    const solarPanel = section.locator('[data-business-panel="solar-plant"]');
    const windPanel = section.locator('[data-business-panel="wind-mill"]');
    const powerPanel = section.locator('[data-business-panel="power-sales"]');

    await expect(solarPanel).toHaveAttribute("data-active", "true");
    await expect(windPanel).toHaveAttribute("data-active", "true", {
      timeout: 8000,
    });

    // Clicking a panel must NOT permanently pause auto-advance once mouse leaves
    await powerPanel.getByRole("button", { name: /Power Sales/i }).click();
    await expect(powerPanel).toHaveAttribute("data-active", "true");
    await page.mouse.move(10, 10);
    await expect(solarPanel).toHaveAttribute("data-active", "true", {
      timeout: 8000,
    });
  });

  test("has no horizontal overflow across all target viewports", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#businesses");

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await section.scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(
        false,
      );
    }
  });

  test("passes axe WCAG 2.2 AA accessibility checks on desktop and mobile", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator("#businesses").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const desktopResults = await new AxeBuilder({ page })
      .include("#businesses")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(desktopResults.violations).toEqual([]);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#businesses").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const mobileResults = await new AxeBuilder({ page })
      .include("#businesses")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(mobileResults.violations).toEqual([]);
  });
});
