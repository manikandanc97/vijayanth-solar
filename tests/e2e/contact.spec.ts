import { expect, test } from "@playwright/test";

test.describe("Homepage Contact Routing (moved to /contact)", () => {
  test("homepage routes contact actions cleanly to /contact without a duplicate inline #contact section", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    // Homepage contact section was replaced by Google Reviews / FAQ;
    // primary contact and enquiry submission now live on /contact.
    await expect(page.locator("#contact")).toHaveCount(0);

    const headerCta = page.locator("header").getByRole("link", {
      name: "Get in Touch",
    });
    await expect(headerCta).toHaveAttribute("href", "/contact");

    const footerContactLink = page
      .locator("#site-footer")
      .getByRole("link", { name: "Contact" });
    await expect(footerContactLink).toHaveAttribute("href", "/contact");

    await headerCta.click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.locator("#contact-overview")).toBeVisible();
  });
});
