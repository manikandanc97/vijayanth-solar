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
  "why-choose-us",
);

test.describe("Why Choose Us Section", () => {
  test("renders approved bento grid, image panel, 4 numbered cards, no disclaimer, and CTA on desktop", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.locator("#why-choose-us");
    await expect(section).toBeVisible();
    await section.scrollIntoViewIfNeeded();

    // Eyebrow & two-tone H2
    await expect(section.getByText("The Cosmic Advantage")).toBeVisible();
    await expect(
      section.getByRole("heading", {
        level: 2,
        name: /More Than Energy\. A Better Tomorrow\./i,
      }),
    ).toBeVisible();

    // Image loads cleanly (wait for lazy-loaded next/image decode after scroll)
    const image = section.getByRole("img", {
      name: /Engineers inspecting utility-scale photovoltaic solar panels/i,
    });
    await expect(image).toBeVisible();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);

    // Statement panel
    await expect(section.getByText("Our Purpose")).toBeVisible();
    await expect(
      section.getByText("Energy with Responsibility."),
    ).toBeVisible();

    // Four approved features
    const expectedFeatures = [
      "Renewable Energy Focus",
      "Diversified Energy Portfolio",
      "Business-Focused Solutions",
      "Sustainable Vision",
    ];
    for (const title of expectedFeatures) {
      await expect(
        section.getByRole("heading", { level: 3, name: title }),
      ).toBeVisible();
    }
    for (const num of ["01", "02", "03", "04"]) {
      await expect(section.getByText(num, { exact: true })).toBeVisible();
    }

    // Disclaimer removed & CTA link preserved
    await expect(
      section.getByText("Provisional company values subject to client review."),
    ).toHaveCount(0);
    await expect(
      section.getByRole("link", { name: "Get to Know Us" }),
    ).toHaveAttribute("href", "#about");

    await section.screenshot({
      path: path.join(SCREENSHOT_DIR, "why-choose-us-1440.png"),
    });

    expect(errors).toEqual([]);
  });

  test("captures tablet and mobile layouts with zero horizontal overflow across all viewports", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#why-choose-us");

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
          path: path.join(SCREENSHOT_DIR, `why-choose-us-${vp.width}.png`),
        });
      }
    }
  });

  test("reports axe WCAG 2.2 AA accessibility results on desktop and mobile", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator("#why-choose-us").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const desktopResults = await new AxeBuilder({ page })
      .include("#why-choose-us")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#why-choose-us").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const mobileResults = await new AxeBuilder({ page })
      .include("#why-choose-us")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    expect(desktopResults.violations).toEqual([]);
    expect(mobileResults.violations).toEqual([]);
  });
});
