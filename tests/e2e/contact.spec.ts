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

const SCREENSHOT_DIR = path.join(process.cwd(), "test-results", "contact");

test.describe("Contact & WhatsApp Enquiry Section", () => {
  test("renders approved layout, unconfigured contact rows, disabled direct WhatsApp CTA, and validates form", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.locator("#contact");
    await expect(section).toBeVisible();
    await section.scrollIntoViewIfNeeded();

    // Eyebrow & two-tone H2
    await expect(section.getByText("Let's Connect")).toBeVisible();
    await expect(
      section.getByRole("heading", {
        level: 2,
        name: /Let's Power a Better Future Together\./i,
      }),
    ).toBeVisible();

    // Dummy contact rows (office address remains pending)
    await expect(
      section.getByRole("link", { name: "9876543210" }),
    ).toBeVisible();
    await expect(
      section.getByRole("link", { name: "info@vidhyancosmicpowers.com" }),
    ).toBeVisible();
    await expect(
      section.getByText("Office address to be updated"),
    ).toBeVisible();

    // Direct WhatsApp button is disabled until verified number is configured
    const directBtn = section.getByRole("button", {
      name: "Chat on WhatsApp",
    });
    await expect(directBtn).toBeDisabled();

    // Screenshot before validation errors
    await section.screenshot({
      path: path.join(SCREENSHOT_DIR, "contact-1440.png"),
    });

    // Submit empty form -> shows errors for required fields only
    await section.getByRole("button", { name: "Send via WhatsApp" }).click();
    await expect(
      section.getByText("Please enter your full name."),
    ).toBeVisible();
    await expect(
      section.getByText("Please enter a valid email address."),
    ).toBeVisible();
    await expect(
      section.getByText("Please enter a valid 10-digit phone number."),
    ).toBeVisible();

    // Fill only required fields (Business Category and Message are optional)
    await section.getByLabel(/Full Name/i).fill("Aarav Kumar");
    await section.getByLabel(/Email Address/i).fill("aarav@example.com");
    await section.getByLabel(/Phone Number/i).fill("9876543210");
    await section.getByRole("button", { name: "Send via WhatsApp" }).click();

    // Truthful status (never displays a false message-sent confirmation)
    const status = section.getByRole("status");
    await expect(status).toBeVisible();
    await expect(
      status.getByText(/Your enquiry has not been sent/i),
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("captures tablet and mobile layouts with zero horizontal overflow across all viewports", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#contact");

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
          path: path.join(SCREENSHOT_DIR, `contact-${vp.width}.png`),
        });
      }
    }
  });

  test("reports axe WCAG 2.2 AA accessibility results on desktop and mobile", async ({
    page,
  }) => {
    await page.goto("/");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator("#contact").scrollIntoViewIfNeeded();
    const desktopResults = await new AxeBuilder({ page })
      .include("#contact")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#contact").scrollIntoViewIfNeeded();
    const mobileResults = await new AxeBuilder({ page })
      .include("#contact")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    expect(desktopResults.violations).toEqual([]);
    expect(mobileResults.violations).toEqual([]);
  });
});
