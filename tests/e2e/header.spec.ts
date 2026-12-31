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

test.describe("Header & Navigation", () => {
  test("desktop renders floating header with logo, nav links, and CTA", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const header = page.locator("header");
    await expect(header).toBeVisible();

    const logoLink = header.getByRole("link", {
      name: /Vidhyan Cosmic Powers/i,
    });
    await expect(logoLink).toBeVisible();

    const nav = page.getByRole("navigation", { name: "Primary navigation" });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "About Us" })).toBeVisible();
    await expect(
      nav.getByRole("button", { name: "Our Businesses" }),
    ).toBeVisible();
    await expect(nav.getByRole("link", { name: "Projects" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Contact" })).toHaveCount(0);

    const cta = header.getByRole("link", { name: "Get in Touch" });
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute("href", "/contact");

    // Verify floating positioning at the top of the page
    await expect(header).toHaveAttribute("data-scrolled", "false");
    await expect(header).toHaveAttribute("data-header-state", "top");
    const initialHeaderBox = await header.boundingBox();
    expect(initialHeaderBox).not.toBeNull();
    expect(initialHeaderBox!.y).toBeGreaterThanOrEqual(28);
    expect(initialHeaderBox!.y).toBeLessThanOrEqual(36);

    // Slight scroll should NOT prematurely dock the navbar to full width
    await page.evaluate(() => window.scrollTo(0, 60));
    await expect(header).toHaveAttribute("data-scrolled", "false");
    await expect(header).toHaveAttribute("data-header-state", "top");

    // Verify smooth glide-in to docked full-width top bar after scrolling past half of the hero
    await page.evaluate(() => window.scrollTo(0, 560));
    await expect(header).toHaveAttribute("data-scrolled", "true");
    await expect(header).toHaveAttribute("data-header-state", "docked");
    await expect
      .poll(async () => {
        const box = await header.boundingBox();
        return box ? Math.round(box.y) : -1;
      })
      .toBe(0);
    await expect
      .poll(async () => {
        const bar = header.locator("> div");
        const box = await bar.boundingBox();
        return box ? Math.round(box.width) : 0;
      })
      .toBe(1440);
  });

  test("desktop Our Businesses dropdown supports click, keyboard, Escape, and outside click", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("[data-global-loader]")).toHaveCount(0, {
      timeout: 5000,
    });

    const trigger = page.getByRole("button", { name: "Our Businesses" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    // Open via click
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    const dropdown = page.getByRole("group", { name: "Our Businesses" });
    await expect(dropdown).toBeVisible();
    const solarLink = dropdown.getByRole("link", { name: /Solar Plant/i });
    const windLink = dropdown.getByRole("link", { name: /Wind Mill/i });
    const powerLink = dropdown.getByRole("link", { name: /Power Sales/i });
    await expect(solarLink).toBeVisible();
    await expect(windLink).toBeVisible();
    await expect(powerLink).toBeVisible();

    // Close via Escape and verify focus returns to trigger
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(dropdown).toBeHidden();
    await expect(trigger).toBeFocused();

    // Open via ArrowDown and navigate with keyboard
    await page.keyboard.press("ArrowDown");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(solarLink).toBeFocused();

    await page.keyboard.press("ArrowDown");
    await expect(windLink).toBeFocused();

    await page.keyboard.press("End");
    await expect(powerLink).toBeFocused();

    await page.keyboard.press("Home");
    await expect(solarLink).toBeFocused();

    // Close via outside click
    await page.locator("h1").click();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(dropdown).toBeHidden();
  });

  test("mobile navigation opens, expands Our Businesses, and closes on Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuButton = page.getByRole("button", {
      name: "Open navigation menu",
    });
    await expect(menuButton).toBeVisible();
    const box = await menuButton.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.width)).toBeGreaterThanOrEqual(44);
    expect(Math.round(box!.height)).toBeGreaterThanOrEqual(44);

    // Desktop nav should be hidden on mobile
    await expect(
      page.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeHidden();

    await menuButton.click();
    const dialog = page.getByRole("dialog", { name: /navigation menu/i });
    await expect(dialog).toBeVisible();

    const businessesToggle = dialog.getByRole("button", {
      name: "Our Businesses",
    });
    await expect(businessesToggle).toHaveAttribute("aria-expanded", "false");
    await businessesToggle.click();
    await expect(businessesToggle).toHaveAttribute("aria-expanded", "true");
    await expect(
      dialog.getByRole("link", { name: "Solar Plant" }),
    ).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Wind Mill" })).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "Power Sales" }),
    ).toBeVisible();

    const mobileNav = dialog.getByRole("navigation", {
      name: "Mobile primary navigation",
    });
    await expect(mobileNav.getByRole("link", { name: "Contact" })).toHaveCount(
      0,
    );
    await expect(
      dialog.getByRole("link", { name: "Get in Touch" }),
    ).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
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

  test("passes axe accessibility checks on header page", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
