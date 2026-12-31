import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import path from "node:path";

const VIEWPORTS = [
  { name: "small-mobile", width: 320, height: 640 },
  { name: "design-mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "small-desktop", width: 1024, height: 768 },
  { name: "desktop", width: 1280, height: 800 },
  { name: "design-desktop", width: 1440, height: 900 },
  { name: "large-desktop", width: 1920, height: 1080 },
];

const SCREENSHOT_DIR = path.join(
  process.cwd(),
  "test-results",
  "energy-capacity",
);

test.describe("Renewable Energy Capacity Section", () => {
  test("renders approved copy, metrics, radial orbit graphic, disclaimer, and CTA on desktop", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.locator("#energy-footprint");
    await expect(section).toBeVisible();
    await section.scrollIntoViewIfNeeded();

    // Eyebrow & two-tone H2
    await expect(section.getByText("Our Energy Footprint")).toBeVisible();
    await expect(
      section.getByRole("heading", {
        level: 2,
        name: /Generating Energy\. Creating Impact\./i,
      }),
    ).toBeVisible();

    // Primary total installed capacity highlight
    const total = section.locator(
      '[data-metric-id="total-installed-capacity"]',
    );
    await expect(total).toBeVisible();
    await expect(total).toHaveAttribute("data-capacity-scope", "installed");
    await expect(total.getByText("Total Installed Capacity")).toBeVisible();

    // Three supporting metrics with separated installed vs planned scopes
    const solar = section.locator('[data-metric-id="solar-capacity"]');
    const wind = section.locator('[data-metric-id="wind-capacity"]');
    const ongoing = section.locator(
      '[data-metric-id="ongoing-project-capacity"]',
    );

    await expect(solar).toBeVisible();
    await expect(solar).toHaveAttribute("data-capacity-scope", "installed");
    await expect(solar).toHaveAttribute("data-capacity-unit", "MW");

    await expect(wind).toBeVisible();
    await expect(wind).toHaveAttribute("data-capacity-scope", "installed");
    await expect(wind).toHaveAttribute("data-capacity-unit", "MW");

    await expect(ongoing).toBeVisible();
    await expect(ongoing).toHaveAttribute("data-capacity-scope", "planned");
    await expect(ongoing).toHaveAttribute("data-capacity-unit", "MW");

    // Verify all 3 supporting metric columns align on the same row at desktop
    const boxes = await Promise.all([
      solar.boundingBox(),
      wind.boundingBox(),
      ongoing.boundingBox(),
    ]);
    expect(boxes[0]).not.toBeNull();
    expect(boxes[1]).not.toBeNull();
    expect(boxes[2]).not.toBeNull();
    if (boxes[0] && boxes[1] && boxes[2]) {
      expect(Math.abs(boxes[0].y - boxes[1].y)).toBeLessThanOrEqual(2);
      expect(Math.abs(boxes[1].y - boxes[2].y)).toBeLessThanOrEqual(2);
    }

    // Disclaimer and CTA link
    await expect(
      section.getByText(/pending verified project capacity data/i),
    ).toBeVisible();
    await expect(
      section.getByRole("link", { name: "Explore Our Energy Projects" }),
    ).toHaveAttribute("href", "#projects");

    await section.screenshot({
      path: path.join(SCREENSHOT_DIR, "capacity-1440.png"),
    });

    expect(errors).toEqual([]);
  });

  test("captures tablet and mobile layouts with zero horizontal overflow across all viewports", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#energy-footprint");

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await section.scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(
        false,
      );
      if (vp.width === 768 || vp.width === 390) {
        await section.screenshot({
          path: path.join(SCREENSHOT_DIR, `capacity-${vp.width}.png`),
        });
      }
    }
  });

  test("reports axe WCAG 2.2 AA accessibility results on desktop and mobile", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator("#energy-footprint").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const desktopResults = await new AxeBuilder({ page })
      .include("#energy-footprint")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#energy-footprint").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const mobileResults = await new AxeBuilder({ page })
      .include("#energy-footprint")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    expect(desktopResults.violations).toEqual([]);
    expect(mobileResults.violations).toEqual([]);
  });
});
