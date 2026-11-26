import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21aa"];
const TOTAL = (JSON.parse(readFileSync(join(__dirname, "..", "data", "tools.json"), "utf8")) as unknown[]).length;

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

/** Wait for hydration and for the hero entrance animation to finish. */
async function settleHome(page: Page) {
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("status").filter({ hasText: /shown/ })).toBeVisible();
  await expect(page.locator("h1")).toHaveCSS("opacity", "1");
}

/** Dark is the default; light is picked the way the toggle stores it. */
async function useTheme(page: Page, theme: "light" | "dark") {
  if (theme === "light") {
    await page.addInitScript(() => window.localStorage.setItem("theme", "light"));
  }
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await useTheme(page, theme);
    });

    test("home page has no axe violations", async ({ page }) => {
      await page.goto("/");
      await settleHome(page);
      await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${theme}\\b`));
      await expectNoViolations(page);
      await page.screenshot({ path: `screenshots/home-${theme}.png` });
    });

    test("tool page has no axe violations", async ({ page }) => {
      await page.goto("/tools/zebra/");
      await page.waitForLoadState("networkidle");
      await expect(page.getByRole("heading", { level: 1, name: "Zebra" })).toBeVisible();
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${theme}\\b`));
      await expectNoViolations(page);
      await page.screenshot({ path: `screenshots/tool-page-${theme}.png` });
    });

    test("command palette opens with the keyboard and closes with Escape", async ({ page }) => {
      await page.goto("/");
      await settleHome(page);
      await page.keyboard.press("ControlOrMeta+k");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')))
        .toBe(true);
      await page.keyboard.type("zebra");
      await expect(dialog.getByRole("option").first()).toHaveText(/^Z\s*Zebra/);
      await expectNoViolations(page);
      if (theme === "dark") await page.screenshot({ path: "screenshots/command-menu-dark.png" });
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    });
  });
}

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("home page on a phone has no axe violations", async ({ page }) => {
    await page.goto("/");
    await settleHome(page);
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expectNoViolations(page);
    await page.screenshot({ path: "screenshots/home-mobile-dark.png" });
  });

  test("nav links collapse into a menu", async ({ page }) => {
    await page.goto("/");
    await settleHome(page);
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu.getByRole("link", { name: "Tools" })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Submit" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  });
});

test("filters sync to the URL and the empty state shows", async ({ page }) => {
  await page.goto("/?category=wallets&tags=hardware");
  await settleHome(page);
  const sidebar = page.getByRole("navigation", { name: "Categories" });
  await expect(sidebar.getByRole("button", { name: /^Wallets/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /^hardware/, pressed: true })).toBeVisible();

  await page.getByRole("radio", { name: "Active" }).click();
  await expect(page).toHaveURL(/status=active/);

  await page.getByRole("searchbox", { name: "Filter tools" }).fill("zzzz-no-match");
  await expect(page.getByText("No tools match. Try a broader search or reset filters.")).toBeVisible();
  await expect(page).toHaveURL(/q=zzzz-no-match/);
  await expect(page).toHaveURL(/category=wallets/);
  await expect(page).toHaveURL(/tags=hardware/);

  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.getByRole("status").filter({ hasText: /shown/ })).toHaveText(`${TOTAL} shown`);
  await expect(page).toHaveURL(/\/$/);
});

test("hero search drives the directory filter and Enter scrolls to the tools", async ({ page }) => {
  await page.goto("/");
  await settleHome(page);
  const hero = page.getByRole("search", { name: "Search the directory" }).getByRole("searchbox");
  await hero.fill("zebra");
  await expect(page).toHaveURL(/q=zebra/);
  await expect(page.getByRole("searchbox", { name: "Filter tools" })).toHaveValue("zebra");
  await expect(page.getByRole("status").filter({ hasText: /shown/ })).not.toHaveText(`${TOTAL} shown`);
  await hero.press("Enter");
  await expect(page.locator("#tools")).toBeInViewport();
});

test("dark is the default, and the toggle switches to light and system", async ({ page }) => {
  // A fresh profile on a light OS still gets the dark theme.
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await settleHome(page);
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);

  await page.getByRole("button", { name: "Change theme" }).click();
  await page.getByRole("menuitemradio", { name: "Light" }).click();
  await expect(page.locator("html")).toHaveClass(/\blight\b/);

  await page.getByRole("button", { name: "Change theme" }).click();
  await page.getByRole("menuitemradio", { name: "System" }).click();
  await expect(page.locator("html")).toHaveClass(/\blight\b/);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveClass(/\blight\b/);
});

test("home page logs no browser console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await settleHome(page);
  await page.mouse.wheel(0, 4000);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});
