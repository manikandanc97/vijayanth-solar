import { expect, type Locator, test } from "@playwright/test";
import { MOTION_PRESETS } from "../../lib/animations/presets";

async function bringIntoView(locator: Locator, viewportRatio = 0.5) {
  await locator.evaluate((element, ratio) => {
    const top = window.scrollY + element.getBoundingClientRect().top;
    window.scrollTo({
      top: top - window.innerHeight * ratio,
      behavior: "instant",
    });
  }, viewportRatio);
}

function readLetterMotion(letter: Locator) {
  return letter.evaluate((element) => {
    const style = getComputedStyle(element);
    const matrix = new DOMMatrixReadOnly(style.transform);
    return { x: matrix.m41, y: matrix.m42, opacity: Number(style.opacity) };
  });
}

test("the hero slides letters in after the loader starts exiting", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const heading = page.locator("#hero-heading");
  const letters = heading.locator(".motion-text-character");
  await expect(letters.first()).toBeAttached();
  await expect(page.locator('[data-global-loader="loading"]')).toHaveCount(0);
  await expect(heading).toHaveCSS("perspective", "400px");
  const animatingHeight = await heading.evaluate(
    (element) => element.getBoundingClientRect().height,
  );
  await expect(letters).toHaveCount(0);
  await expect(heading).toHaveCSS("opacity", "1");
  await expect(heading).toHaveCSS("perspective", "none");
  expect(
    await heading.evaluate((element) => element.getBoundingClientRect().height),
  ).toBe(animatingHeight);
});

test("a section heading plays through its character stagger once after entry", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("[data-global-loader]")).toHaveCount(0);

  const heading = page.locator("#about-heading");
  const letters = heading.locator(".motion-text-character");
  await expect(heading).toHaveCSS("opacity", "0");
  await expect(letters).toHaveCount(0);
  const originalHeight = await heading.evaluate(
    (element) => element.getBoundingClientRect().height,
  );

  await bringIntoView(heading, 0.94);
  await expect(heading).toHaveCSS("opacity", "0");
  await expect(letters).toHaveCount(0);

  await bringIntoView(heading, 0.86);
  await expect(letters.first()).toBeAttached();
  await expect(heading.locator(".motion-text-line").first()).toHaveCSS(
    "overflow-x",
    "visible",
  );
  await expect(
    heading.locator(".text-heading-accent .motion-text-character").first(),
  ).toBeAttached();
  const last = await readLetterMotion(letters.last());
  expect(last.x).toBeGreaterThan(0);
  expect(last.y).toBe(0);
  expect(last.opacity).toBeLessThan(1);
  expect(
    await heading.evaluate((element) => element.getBoundingClientRect().height),
  ).toBe(originalHeight);

  await expect(letters).toHaveCount(0);
  await expect(heading.locator(".text-heading-accent")).toBeVisible();

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await bringIntoView(heading);
  await expect(heading).toHaveCSS("opacity", "1");
  await expect(letters).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/\blenis\b/);
  await expect(page.locator("#why-choose-us-heading")).toHaveCSS(
    "opacity",
    "1",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(letters).toHaveCount(0);
});

test("a fast wheel scroll starts the same one-shot heading reveal", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome");
  await page.goto("/");
  await expect(page.locator("[data-global-loader]")).toHaveCount(0);
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);

  const heading = page.locator("#about-heading");
  const letters = heading.locator(".motion-text-character");
  const wheelTo = async (viewportRatio: number) => {
    const distance = await heading.evaluate(
      (element, ratio) =>
        element.getBoundingClientRect().top - window.innerHeight * ratio,
      viewportRatio,
    );
    await page.mouse.wheel(0, distance / MOTION_PRESETS.lenis.wheelMultiplier);
  };

  await page.mouse.move(620, 475);
  await wheelTo(0.5);
  await expect
    .poll(() =>
      heading.evaluate(
        (element) => element.getBoundingClientRect().top / window.innerHeight,
      ),
    )
    .toBeLessThan(0.53);
  await expect(letters.last()).toBeAttached();
  await expect
    .poll(async () => (await readLetterMotion(letters.last())).opacity)
    .toBeGreaterThan(0.2);
  await expect(letters).toHaveCount(0);
  await expect(heading).toHaveCSS("opacity", "1");
});

test("a heading re-splits on resize without restarting its entrance", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome");
  await page.goto("/");
  await expect(page.locator("[data-global-loader]")).toHaveCount(0);

  const heading = page.locator("#about-heading");
  const letters = heading.locator(".motion-text-character");
  await bringIntoView(heading, 0.78);
  const originalLetter = await letters.first().elementHandle();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction((letter) => !letter.isConnected, originalLetter);
  const resizedHeight = await heading.evaluate(
    (element) => element.getBoundingClientRect().height,
  );
  expect((await readLetterMotion(letters.first())).x).toBeLessThan(30);
  await expect(
    heading.locator(".text-heading-accent .motion-text-character").first(),
  ).toBeAttached();

  await expect(letters).toHaveCount(0);
  expect(
    await heading.evaluate((element) => element.getBoundingClientRect().height),
  ).toBe(resizedHeight);
});

test("wheel smoothing and keyboard anchor navigation share the same scroll position", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chrome");
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);

  const samples = await page.evaluateHandle(() => {
    const offsets: number[] = [];
    window.addEventListener("scroll", () => offsets.push(window.scrollY), {
      passive: true,
    });
    return offsets;
  });
  await page.mouse.move(800, 500);
  await page.mouse.wheel(0, 320);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(460);
  const offsets = await samples.jsonValue();
  expect(
    offsets.filter((offset) => offset > 0 && offset < 450).length,
  ).toBeGreaterThan(2);

  await page.locator('#home a[href="#businesses"]').press("Enter");
  await expect(page).toHaveURL(/#businesses$/);
  const destination = page.locator("#businesses");
  await expect(destination).toBeFocused();
  await expect(page.locator("header")).toHaveAttribute(
    "data-header-state",
    "docked",
  );
  const targetTop = await destination.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  expect(Math.abs(targetTop - 120)).toBeLessThan(2);

  await page.getByRole("button", { name: "Back to top" }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator("header")).toHaveAttribute(
    "data-header-state",
    "top",
  );
});

test("mobile cards wait to reveal until their own viewport entry", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-chrome");
  await page.goto("/");
  await expect(page.locator("[data-global-loader]")).toHaveCount(0);

  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 185, y: 700 }],
  });
  for (let y = 655; y >= 250; y -= 45) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: 185, y }],
    });
  }
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(250);
  await expect(page.locator("html")).not.toHaveClass(/\blenis-smooth\b/);
  await cdp.detach();

  const cards = page.locator("article[data-project-slug]");
  await bringIntoView(cards.first());
  await expect(cards.first()).toHaveCSS("opacity", "1");
  await expect(cards.last()).toHaveCSS("opacity", "0");
  await bringIntoView(cards.last());
  await expect(cards.last()).toHaveCSS("opacity", "1");
});

test("the loader and reveals leave the server-rendered content usable without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/");
    await expect(page.locator("[data-global-loader]")).toBeHidden();
    await expect(page.locator("[data-loader-stage]").first()).toHaveCSS(
      "opacity",
      "1",
    );
    await expect(page.locator("#about-heading")).toHaveCSS("opacity", "1");
  } finally {
    await page.close();
  }
});
