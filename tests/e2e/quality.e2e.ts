import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(violations.map(({ id, help, nodes }) => ({
    id,
    help,
    elements: nodes.map(({ target }) => target),
  }))).toEqual([]);
}

async function signIn(page: Page) {
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/sales$/);
  await expect(page.getByRole("heading", { name: "My leads", exact: true })).toBeVisible();
}

test("sample sign-in, workspace accessibility, and sign-out", async ({ page }) => {
  await page.goto("/sales");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expectAccessible(page);

  const password = page.getByLabel("Sample password");
  const samplePassword = await password.inputValue();
  await password.fill("incorrect");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Use the sample email and password" })).toBeVisible();
  await password.fill(samplePassword);
  await signIn(page);
  await expectAccessible(page);

  await page.getByRole("button", { name: "Appearance" }).click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(page.locator(".app-shell")).toHaveAttribute("data-shell-theme", "dark");
  await expectAccessible(page);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.locator("html")).toHaveCSS("overflow-y", "visible");
});

test.describe("narrow sales workspace", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 650 },
    reducedMotion: "reduce",
  });

  test("scrolls inside the shell and saves a lead with a calendar date", async ({ page }) => {
    await page.goto("/sign-in");
    await signIn(page);
    const main = page.getByRole("main");
    const header = page.getByRole("banner");
    const headerTop = await header.evaluate((element) => element.getBoundingClientRect().top);

    await main.evaluate((element) => { element.scrollTop = element.scrollHeight; });
    await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    await expect.poll(() => header.evaluate((element) => element.getBoundingClientRect().top)).toBe(headerTop);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(page.locator("html")).toHaveCSS("overscroll-behavior-y", "none");

    await page.getByRole("button", { name: "Open navigation" }).click();
    const navigation = page.getByRole("dialog", { name: "Workspace navigation" });
    await navigation.getByRole("button", { name: "Follow-ups", exact: true }).click();
    await expect(navigation).toBeHidden();
    await expect(page.getByRole("heading", { name: "Follow-ups", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Add lead", exact: true }).click();
    const form = page.getByRole("dialog", { name: "Add lead" });
    await form.getByLabel("Customer name").fill("UI smoke lead");
    await form.getByLabel("Project").fill("Showroom floor");
    await form.getByLabel("Source").selectOption("Referral");
    await form.getByRole("button", { name: "Follow-up date" }).click();
    const calendar = page.getByRole("dialog", { name: "Follow-up calendar" });
    await expect(calendar.getByRole("grid")).toBeVisible();
    await calendar.getByRole("button", { name: "Today", exact: true }).click();
    await expect(calendar).toBeHidden();
    await form.getByRole("button", { name: "Add lead", exact: true }).click();
    await expect(page.getByRole("table").getByRole("button", { name: /^UI smoke lead/ })).toBeVisible();
  });
});
