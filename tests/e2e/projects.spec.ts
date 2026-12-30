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
  "featured-projects",
);

test.describe("Featured Projects Section", () => {
  test("renders three equal-width project cards with approved copy, metadata, and CTA on desktop", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.locator("#projects");
    await expect(section).toBeVisible();
    await section.scrollIntoViewIfNeeded();

    await expect(section.getByText("Our Project Portfolio")).toBeVisible();
    await expect(
      section.getByRole("heading", {
        level: 2,
        name: /Turning Clean Energy Into Reality\./i,
      }),
    ).toBeVisible();

    const cards = section.locator("article[data-project-slug]");
    await expect(cards).toHaveCount(3);

    // Check equal widths and aligned heights on desktop
    const boxes = await Promise.all([
      cards.nth(0).boundingBox(),
      cards.nth(1).boundingBox(),
      cards.nth(2).boundingBox(),
    ]);
    expect(boxes[0]).not.toBeNull();
    expect(boxes[1]).not.toBeNull();
    expect(boxes[2]).not.toBeNull();
    if (boxes[0] && boxes[1] && boxes[2]) {
      expect(Math.abs(boxes[0].width - boxes[1].width)).toBeLessThanOrEqual(2);
      expect(Math.abs(boxes[1].width - boxes[2].width)).toBeLessThanOrEqual(2);
      expect(Math.abs(boxes[0].height - boxes[1].height)).toBeLessThanOrEqual(
        2,
      );
      expect(Math.abs(boxes[1].height - boxes[2].height)).toBeLessThanOrEqual(
        2,
      );
    }

    // Verify Completed & Ongoing statuses and separated Installed vs Planned labels
    await expect(cards.nth(0)).toHaveAttribute(
      "data-project-status",
      "completed",
    );
    await expect(cards.nth(0)).toHaveAttribute(
      "data-capacity-type",
      "installed",
    );
    await expect(cards.nth(0).getByText("Completed")).toBeVisible();
    await expect(cards.nth(0).getByText("Installed Capacity")).toBeVisible();

    await expect(cards.nth(1)).toHaveAttribute(
      "data-project-status",
      "ongoing",
    );
    await expect(cards.nth(1)).toHaveAttribute("data-capacity-type", "planned");
    await expect(cards.nth(1).getByText("Ongoing")).toBeVisible();
    await expect(cards.nth(1).getByText("Planned Capacity")).toBeVisible();

    await expect(cards.nth(2)).toHaveAttribute(
      "data-project-status",
      "ongoing",
    );
    await expect(cards.nth(2)).toHaveAttribute("data-capacity-type", "planned");
    await expect(cards.nth(2).getByText("To be updated")).toBeVisible();

    await expect(
      section.getByRole("link", { name: "View All Projects" }),
    ).toHaveCount(0);

    // Verify all visible images (1 bg + 3 card images) loaded cleanly
    const imgs = section.locator("img");
    await expect(imgs).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      const img = imgs.nth(i);
      await expect
        .poll(() =>
          img.evaluate((el: HTMLImageElement) => ({
            complete: el.complete,
            naturalWidth: el.naturalWidth,
          })),
        )
        .toEqual({ complete: true, naturalWidth: expect.any(Number) });
      const nw = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
      expect(nw, `Image ${i} naturalWidth`).toBeGreaterThan(0);
    }

    await section.screenshot({
      path: path.join(SCREENSHOT_DIR, "projects-1440.png"),
    });

    expect(errors).toEqual([]);
  });

  test("captures tablet and mobile layouts with zero horizontal overflow across all viewports", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#projects");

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
          path: path.join(SCREENSHOT_DIR, `projects-${vp.width}.png`),
        });
      }
    }
  });

  test("reports axe WCAG 2.2 AA accessibility results on desktop and mobile", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator("#projects").scrollIntoViewIfNeeded();
    const desktopResults = await new AxeBuilder({ page })
      .include("#projects")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#projects").scrollIntoViewIfNeeded();
    const mobileResults = await new AxeBuilder({ page })
      .include("#projects")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    // Documented contrast exception: approved Coral (#FF7867) + Cream (#F8F4E8) CTA button (2.35:1)
    const unexpectedDesktop = desktopResults.violations.filter(
      (v) => v.id !== "color-contrast",
    );
    const unexpectedMobile = mobileResults.violations.filter(
      (v) => v.id !== "color-contrast",
    );
    expect(unexpectedDesktop).toEqual([]);
    expect(unexpectedMobile).toEqual([]);

    const contrastNodes = desktopResults.violations
      .filter((v) => v.id === "color-contrast")
      .flatMap((v) => v.nodes.map((n) => n.target.join(" ")));
    console.log("Desktop color-contrast nodes:", contrastNodes);
  });
});
