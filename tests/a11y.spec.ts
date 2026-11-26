import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21aa"];

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    targets: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
  }));
  expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
}

async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  // Wait for the directory to hydrate from the URL.
  await expect(page.getByRole("status").filter({ hasText: /shown/ })).toBeVisible();
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test("home page has no axe violations", async ({ page }) => {
      await page.goto("/");
      await settle(page);
      await expect(page.locator("html")).toHaveClass(new RegExp(colorScheme));
      await expectNoViolations(page);
      await page.screenshot({ path: `screenshots/home-${colorScheme}.png` });
    });

    test("tool page has no axe violations", async ({ page }) => {
      await page.goto("/tools/zebra/");
      await page.waitForLoadState("networkidle");
      await expect(page.getByRole("heading", { level: 1, name: "Zebra" })).toBeVisible();
      await expectNoViolations(page);
      if (colorScheme === "light") await page.screenshot({ path: "screenshots/tool-page-light.png" });
    });

    test("command palette opens with the keyboard and closes with Escape", async ({ page }) => {
      await page.goto("/");
      await settle(page);
      await page.locator("body").click({ position: { x: 5, y: 300 } });
      await page.keyboard.press("ControlOrMeta+k");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')))
        .toBe(true);
      await page.keyboard.type("zebra");
      await expect(dialog.getByRole("option", { name: /Zebra/ }).first()).toBeVisible();
      await expectNoViolations(page);
      if (colorScheme === "dark") await page.screenshot({ path: "screenshots/command-menu-dark.png" });
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    });
  });
}

test.describe("mobile", () => {
  test.use({ colorScheme: "dark", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("home page on a phone has no axe violations", async ({ page }) => {
    await page.goto("/");
    await settle(page);
    await expectNoViolations(page);
    await page.screenshot({ path: "screenshots/home-mobile-dark.png" });
  });
});

test("filters sync to the URL and the empty state shows", async ({ page }) => {
  await page.goto("/?category=wallets&tags=hardware");
  await settle(page);
  await expect(page.getByRole("radio", { name: /^Wallets/ })).toHaveAttribute("data-state", "on");
  await expect(page.getByRole("button", { name: /^hardware/, pressed: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search tools, tags, maintainers" }).fill("zzzz-no-match");
  await expect(page.getByText("No tools match. Try a broader search or reset the filters.")).toBeVisible();
  await expect(page).toHaveURL(/q=zzzz-no-match/);
  await page.getByRole("button", { name: "Reset filters" }).first().click();
  await expect(page.getByRole("status").filter({ hasText: /shown/ })).toHaveText(/^(\d+) of \1 shown$/);
});

test("theme toggle switches between light, dark and system", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await settle(page);
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Change theme" }).click();
  await page.getByRole("menuitemradio", { name: "Light" }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByRole("button", { name: "Change theme" }).click();
  await page.getByRole("menuitemradio", { name: "System" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveClass(/light/);
});
