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
  "blogs-insights",
);

test.describe("Blogs & Insights Section", () => {
  test("renders 55:45 editorial layout with equal column heights, integrated CTA, and images on desktop", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.locator("#blogs-insights");
    await expect(section).toBeVisible();
    await section.scrollIntoViewIfNeeded();
    // Allow scroll reveal animations to finish
    await page.waitForTimeout(1500);

    // Verify section placement after Google Reviews when reviews are published,
    // or after Why Choose Us while placeholder reviews remain unpublished.
    const sectionOrder = await page.evaluate(() => {
      const reviews = document.querySelector("#google-reviews");
      const whyChooseUs = document.querySelector("#why-choose-us");
      const preceding = reviews ?? whyChooseUs;
      const blogs = document.querySelector("#blogs-insights");
      if (!preceding || !blogs) return null;
      return Boolean(
        preceding.compareDocumentPosition(blogs) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
    expect(sectionOrder).toBe(true);

    // Eyebrow & two-tone H2
    await expect(section.getByText("NEWS & INSIGHTS.")).toBeVisible();
    await expect(
      section.getByRole("heading", {
        level: 2,
        name: /Beyond Energy\. Towards Tomorrow\./i,
      }),
    ).toBeVisible();

    // Featured badge and articles
    await expect(section.getByText("Featured Insight")).toBeVisible();
    await expect(
      section.getByRole("heading", {
        level: 3,
        name: "The Future of Solar Power in India",
      }),
    ).toBeVisible();
    await expect(
      section.getByRole("heading", {
        level: 3,
        name: "Understanding Wind Energy Infrastructure",
      }),
    ).toBeVisible();
    await expect(
      section.getByRole("heading", {
        level: 3,
        name: "Renewable Power for Modern Businesses",
      }),
    ).toBeVisible();

    // All images decode cleanly
    const images = section.locator("img");
    const count = await images.count();
    expect(count).toBe(3);
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
    }

    // Equal column heights & matching top/bottom alignment on desktop
    const columnBoxes = await section.evaluate(() => {
      const grid = document.querySelector(
        "#blogs-insights .grid-cols-insights-split",
      );
      if (!grid || grid.children.length < 2) return null;
      const left = grid.children[0].getBoundingClientRect();
      const right = grid.children[1].getBoundingClientRect();
      const cta = document.querySelector('#blogs-insights a[href="/blogs"]');
      const ctaBox = cta ? cta.getBoundingClientRect() : null;
      return {
        leftTop: Math.round(left.top),
        leftBottom: Math.round(left.bottom),
        leftHeight: Math.round(left.height),
        rightTop: Math.round(right.top),
        rightBottom: Math.round(right.bottom),
        rightHeight: Math.round(right.height),
        rightWidth: Math.round(right.width),
        ctaWidth: ctaBox ? Math.round(ctaBox.width) : 0,
        ctaRight: ctaBox ? Math.round(ctaBox.right) : 0,
        rightEdge: Math.round(right.right),
        ctaInsideRight: cta ? grid.children[1].contains(cta) : false,
      };
    });
    expect(columnBoxes).not.toBeNull();
    expect(
      Math.abs(columnBoxes!.leftTop - columnBoxes!.rightTop),
    ).toBeLessThanOrEqual(2);
    expect(
      Math.abs(columnBoxes!.leftBottom - columnBoxes!.rightBottom),
    ).toBeLessThanOrEqual(2);
    expect(
      Math.abs(columnBoxes!.leftHeight - columnBoxes!.rightHeight),
    ).toBeLessThanOrEqual(2);
    expect(columnBoxes!.ctaInsideRight).toBe(true);
    expect(columnBoxes!.ctaWidth).toBeLessThan(columnBoxes!.rightWidth);
    expect(
      Math.abs(columnBoxes!.ctaRight - columnBoxes!.rightEdge),
    ).toBeLessThanOrEqual(2);

    await section.screenshot({
      path: path.join(SCREENSHOT_DIR, "blogs-insights-1440.png"),
    });

    expect(errors).toEqual([]);
  });

  test("verifies responsive overflow, content-width mobile CTA, and captures tablet/mobile screenshots", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#blogs-insights");

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await section.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(
        false,
      );

      if (vp.width === 390) {
        const mobileCta = await section.evaluate(() => {
          const container = document.querySelector("#blogs-insights");
          const cta = document.querySelector(
            '#blogs-insights a[href="/blogs"]',
          );
          if (!container || !cta) return null;
          return {
            ctaWidth: Math.round(cta.getBoundingClientRect().width),
            containerWidth: Math.round(container.getBoundingClientRect().width),
          };
        });
        expect(mobileCta).not.toBeNull();
        expect(mobileCta!.ctaWidth).toBeLessThan(
          mobileCta!.containerWidth - 40,
        );
      }

      if (vp.width === 768 || vp.width === 390) {
        await section.screenshot({
          path: path.join(SCREENSHOT_DIR, `blogs-insights-${vp.width}.png`),
        });
      }
    }
  });

  test("reports axe WCAG 2.2 AA accessibility results on desktop and mobile", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator("#blogs-insights").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const desktopResults = await new AxeBuilder({ page })
      .include("#blogs-insights")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#blogs-insights").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const mobileResults = await new AxeBuilder({ page })
      .include("#blogs-insights")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    expect(desktopResults.violations).toEqual([]);
    expect(mobileResults.violations).toEqual([]);
  });
});
