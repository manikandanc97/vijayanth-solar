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

const SCREENSHOT_DIR = path.join(process.cwd(), "test-results", "footer");

test.describe("Global Footer (Section 09)", () => {
  test("renders approved content, shared contact info, non-working pending social/legal items, watermark, and Back to Top", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const footer = page.locator("#site-footer");
    await expect(footer).toBeVisible();
    await footer.scrollIntoViewIfNeeded();

    // Brand identity
    await expect(
      footer.getByRole("link", { name: /Vidhyan Cosmic Powers.*Home/i }),
    ).toBeVisible();

    // Navigation landmarks
    const exploreNav = footer.getByRole("navigation", {
      name: "Footer explore navigation",
    });
    await expect(exploreNav.getByRole("link", { name: "Home" })).toBeVisible();
    await expect(
      exploreNav.getByRole("link", { name: "About Us" }),
    ).toBeVisible();
    await expect(
      exploreNav.getByRole("link", { name: "Projects" }),
    ).toBeVisible();
    await expect(exploreNav.getByRole("link", { name: "Blogs" })).toBeVisible();
    await expect(
      exploreNav.getByRole("link", { name: "Contact" }),
    ).toBeVisible();

    const businessNav = footer.getByRole("navigation", {
      name: "Footer business categories",
    });
    await expect(
      businessNav.getByRole("link", { name: "Solar Plant" }),
    ).toBeVisible();
    await expect(
      businessNav.getByRole("link", { name: "Wind Mill" }),
    ).toBeVisible();
    await expect(
      businessNav.getByRole("link", { name: "Power Sales" }),
    ).toBeVisible();

    // Pending contact placeholders (no unverified phone/email leaked publicly)
    await expect(footer.getByRole("link", { name: "9876543210" })).toHaveCount(
      0,
    );
    await expect(
      footer.getByRole("link", { name: "info@cosmicpowers.com" }),
    ).toHaveCount(0);
    await expect(footer.getByText("Phone number to be updated")).toBeVisible();
    await expect(footer.getByText("Email to be updated")).toBeVisible();
    await expect(
      footer.getByText("Office address to be updated"),
    ).toBeVisible();

    // Unverified social icons must NOT be exposed as links
    for (const social of ["Facebook", "Instagram", "WhatsApp"]) {
      await expect(
        footer.getByRole("link", { name: new RegExp(social, "i") }),
      ).toHaveCount(0);
      await expect(
        footer.getByRole("img", { name: `${social} link pending` }),
      ).toBeVisible();
    }

    // Legal labels must NOT be exposed as working links yet
    await expect(
      footer.getByRole("link", { name: "Privacy Policy" }),
    ).toHaveCount(0);
    await expect(
      footer.getByRole("link", { name: "Terms of Use" }),
    ).toHaveCount(0);
    await expect(footer.getByText("Privacy Policy")).toBeVisible();
    await expect(footer.getByText("Terms of Use")).toBeVisible();

    // Oversized watermark typography present
    await expect(
      footer.getByText("COSMIC POWERS", { exact: true }),
    ).toBeVisible();

    // Dynamic copyright year
    const currentYear = String(new Date().getFullYear());
    await expect(
      footer.getByText(
        new RegExp(`©\\s*${currentYear}\\s+Vidhyan Cosmic Powers`),
      ),
    ).toBeVisible();

    // Capture desktop screenshot
    await footer.screenshot({
      path: path.join(SCREENSHOT_DIR, "footer-1440.png"),
    });

    // Functional Back to Top button (ensure GlobalLoader has released scroll lock)
    await expect(page.locator("[data-global-loader]")).toHaveCount(0, {
      timeout: 5000,
    });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect
      .poll(async () => page.evaluate(() => window.scrollY), { timeout: 5000 })
      .toBeGreaterThan(200);
    await footer.getByRole("button", { name: "Back to top" }).click();
    await expect
      .poll(async () => page.evaluate(() => window.scrollY), { timeout: 5000 })
      .toBeLessThan(100);

    expect(errors).toEqual([]);
  });

  test("has zero horizontal overflow across all viewports and captures tablet/mobile screenshots", async ({
    page,
  }) => {
    await page.goto("/");
    const footer = page.locator("#site-footer");

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await footer.scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(
        false,
      );

      const watermarkClipped = await page.evaluate(() => {
        const el = document.querySelector(".footer-watermark-wrap");
        if (!el) return false;
        return el.scrollWidth > el.clientWidth + 1;
      });
      expect(watermarkClipped, `Footer watermark clipped at ${vp.name}`).toBe(
        false,
      );

      if (vp.width === 768 || vp.width === 390) {
        await footer.screenshot({
          path: path.join(SCREENSHOT_DIR, `footer-${vp.width}.png`),
        });
      }
    }
  });

  test("passes WCAG 2.2 AA axe-core checks inside the footer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#site-footer").scrollIntoViewIfNeeded();

    const results = await new AxeBuilder({ page })
      .include("#site-footer")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
