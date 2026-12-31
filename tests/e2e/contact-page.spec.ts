import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "small-mobile", width: 320, height: 640 },
  { name: "design-mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "design-desktop", width: 1440, height: 900 },
];

test.describe("Contact Us Page (/contact)", () => {
  test("renders all sections, validates form, and toggles FAQ accordion", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/contact");

    // 01. Inner Page Hero
    const hero = page.locator("#contact-hero");
    await expect(hero).toBeVisible();
    await expect(
      hero.getByRole("navigation", { name: "Breadcrumb" }),
    ).toBeVisible();
    await expect(
      hero.getByRole("heading", { level: 1, name: /Let’s Connect\./i }),
    ).toBeVisible();

    // 02. Contact Overview
    const overview = page.locator("#contact-overview");
    await expect(overview).toBeVisible();
    await expect(
      overview.getByRole("heading", {
        level: 2,
        name: /Start the Conversation\./i,
      }),
    ).toBeVisible();
    await expect(overview.locator("[data-contact-card]")).toHaveCount(4);

    // Form validation & truthful status
    await overview.getByRole("button", { name: "Submit Enquiry" }).click();
    await expect(
      overview.getByText("Please enter your full name."),
    ).toBeVisible();
    await expect(
      overview.getByText("Please enter a valid email address."),
    ).toBeVisible();
    await expect(
      overview.getByText("Please enter a valid 10-digit phone number."),
    ).toBeVisible();

    // Intercept form POST so E2E regression runs never pollute production Supabase enquiries
    await page.route("**/api/enquiries", async (route) => {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          message:
            "Your enquiry has been saved successfully. Our team will review it and reach out to you.",
        }),
      });
    });

    await overview.getByLabel(/Full Name/i).fill("Priya Nair");
    await overview.getByLabel(/Email Address/i).fill("priya@example.com");
    await overview.getByLabel(/Phone Number/i).fill("9876543210");
    await overview.getByRole("button", { name: "Submit Enquiry" }).click();
    await expect(overview.getByRole("status")).toBeVisible();

    // 03. Business Enquiry Focus
    const focus = page.getByRole("region", { name: "How We Can Help." });
    await focus.scrollIntoViewIfNeeded();
    await expect(
      focus.getByRole("link", { name: /Solar Plant/i }),
    ).toHaveAttribute("href", "/businesses/solar-plant");
    await expect(
      focus.getByRole("link", { name: /Wind Mill/i }),
    ).toHaveAttribute("href", "/businesses/wind-mill");
    await expect(
      focus.getByRole("link", { name: /Power Sales/i }),
    ).toHaveAttribute("href", "/businesses/power-sales");

    // 04. Location & Map (pending confirmation until client provides verified coordinates)
    const location = page.getByRole("region", { name: "Visit Our Office." });
    await location.scrollIntoViewIfNeeded();
    await expect(
      location.getByRole("heading", { level: 2, name: /Visit Our Office\./i }),
    ).toBeVisible();
    await expect(
      location.getByRole("heading", {
        level: 3,
        name: /Office Location — Pending Confirmation/i,
      }),
    ).toBeVisible();

    // 05. FAQ Accordion
    const faq = page.getByRole("region", { name: "Contact FAQs." });
    await faq.scrollIntoViewIfNeeded();
    const secondTrigger = faq.getByRole("button", {
      name: /Can I contact you for project discussions\?/i,
    });
    await expect(secondTrigger).toHaveAttribute("aria-expanded", "false");
    await secondTrigger.click();
    await expect(secondTrigger).toHaveAttribute("aria-expanded", "true");

    // 06. Global Footer present
    await expect(page.locator("#site-footer")).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("has zero horizontal overflow at 320, 390, 768, and 1440px", async ({
    page,
  }) => {
    await page.goto("/contact");

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(150);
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
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/contact");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForLoadState("networkidle");
    const desktopResults = await new AxeBuilder({ page })
      .include("#contact-hero")
      .include("#contact-overview")
      .include("#enquiry-focus")
      .include("#office-location")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileResults = await new AxeBuilder({ page })
      .include("#contact-hero")
      .include("#contact-overview")
      .include("#enquiry-focus")
      .include("#office-location")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    expect(desktopResults.violations).toEqual([]);
    expect(mobileResults.violations).toEqual([]);
  });
});
