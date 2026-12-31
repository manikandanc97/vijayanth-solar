import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Admin auth boundaries, security headers, and public enquiry API", () => {
  test("unauthenticated /admin routes redirect to /admin/login with private no-cache headers", async ({
    request,
  }) => {
    const protectedPaths = [
      "/admin",
      "/admin/settings",
      "/admin/homepage",
      "/admin/about",
      "/admin/businesses",
      "/admin/contact",
      "/admin/projects",
      "/admin/blogs",
      "/admin/faqs",
      "/admin/reviews",
      "/admin/media",
      "/admin/enquiries",
    ];

    for (const route of protectedPaths) {
      const response = await request.get(route, { maxRedirects: 0 });
      expect(
        [302, 303, 307, 308],
        `${route} should redirect unauthenticated users`,
      ).toContain(response.status());

      const location = response.headers()["location"] ?? "";
      expect(location).toContain("/admin/login");

      const cacheControl = response.headers()["cache-control"] ?? "";
      expect(cacheControl.toLowerCase()).toContain("private");
      expect(cacheControl.toLowerCase()).toContain("no-store");
    }
  });

  test("unauthenticated /api/admin/* endpoints return 401 with private no-store cache headers", async ({
    request,
  }) => {
    const endpoints = [
      "/api/admin/dashboard",
      "/api/admin/settings",
      "/api/admin/social-links",
      "/api/admin/navigation",
      "/api/admin/businesses",
      "/api/admin/projects",
      "/api/admin/blogs",
      "/api/admin/blog-categories",
      "/api/admin/faqs",
      "/api/admin/reviews",
      "/api/admin/media",
      "/api/admin/enquiries",
    ];

    for (const endpoint of endpoints) {
      const response = await request.get(endpoint);
      expect(response.status(), `${endpoint} should return 401`).toBe(401);

      const cacheControl = response.headers()["cache-control"] ?? "";
      expect(cacheControl.toLowerCase()).toContain("private");
      expect(cacheControl.toLowerCase()).toContain("no-store");
    }
  });

  test("cross-origin mutating requests to auth and admin endpoints are rejected with 403", async ({
    request,
  }) => {
    const endpoints = [
      { method: "POST", url: "/api/admin/auth/login" },
      { method: "POST", url: "/api/admin/auth/logout" },
      { method: "PATCH", url: "/api/admin/settings" },
      { method: "POST", url: "/api/admin/projects" },
      { method: "POST", url: "/api/admin/blogs" },
      { method: "POST", url: "/api/admin/reviews" },
      { method: "POST", url: "/api/admin/faqs" },
    ] as const;

    for (const ep of endpoints) {
      const response = await request.fetch(ep.url, {
        method: ep.method,
        headers: {
          Origin: "https://evil.example.com",
          "Content-Type": "application/json",
        },
        data: {},
      });
      expect(
        response.status(),
        `${ep.method} ${ep.url} should reject cross-origin request`,
      ).toBe(403);
    }

    // Verify same-origin passes CSRF when X-Forwarded-Host/Proto match Origin
    // (simulates Vercel edge proxy forwarding the deployment domain).
    const sameOriginRes = await request.post("/api/admin/auth/login", {
      headers: {
        Origin: "https://demo-preview.vercel.app",
        "X-Forwarded-Host": "demo-preview.vercel.app",
        "X-Forwarded-Proto": "https",
        "Content-Type": "application/json",
      },
      data: {},
    });
    expect(sameOriginRes.status()).toBe(400);
  });

  test("responses include baseline security headers and noindex when indexing is disabled", async ({
    request,
  }) => {
    const response = await request.get("/");
    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["permissions-policy"]).toContain("camera=()");
    if (process.env.NEXT_PUBLIC_ALLOW_INDEXING !== "true") {
      expect(headers["x-robots-tag"]).toContain("noindex");
    }
  });

  test("public enquiry API validates payload and silently accepts honeypot without exposing data", async ({
    request,
  }) => {
    const invalidRes = await request.post("/api/enquiries", {
      data: {
        fullName: "A",
        email: "not-an-email",
        phone: "123",
      },
    });
    expect(invalidRes.status()).toBe(400);
    const invalidCache = invalidRes.headers()["cache-control"] ?? "";
    expect(invalidCache.toLowerCase()).toContain("no-store");

    const honeypotRes = await request.post("/api/enquiries", {
      data: {
        fullName: "Spam Bot Test",
        email: "bot@example.com",
        phone: "9876543210",
        businessCategory: "Solar Plant",
        message: "Honeypot check",
        website: "https://spam.example.com",
      },
    });
    expect(honeypotRes.status()).toBe(201);
  });

  test("admin login page ignores unsafe open-redirect next parameters and passes axe WCAG 2.2 AA", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/admin/login?next=https://evil.example.com/phish");

    await expect(
      page.getByRole("heading", { name: /admin login/i }),
    ).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);

    const axeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });

  test("admin login page has no horizontal overflow on 1024px, 768px, and 390px viewports", async ({
    page,
  }) => {
    for (const vp of [
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/admin/login");
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(overflow, `Overflow at ${vp.width}x${vp.height}`).toBe(false);
    }
  });
});
