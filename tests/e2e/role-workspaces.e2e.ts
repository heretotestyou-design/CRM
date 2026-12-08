import { expect, test } from "@playwright/test";

const roleScreens = {
  Admin: [
    ["/test/admin", "Sales performance"],
    ["/test/admin/teams", "Teams"],
    ["/test/admin/users", "Users and roles"],
    ["/test/admin/meta-ads", "Meta Ads"],
    ["/test/admin/field-tracking", "Field tracking"],
  ],
  "Sales Executive": [
    ["/test/sales-executive", "Team overview"],
    ["/test/sales-executive/lead-inbox", "Lead inbox"],
    ["/test/sales-executive/pipeline", "Team North pipeline"],
    ["/test/sales-executive/quotations", "Quotations"],
    ["/test/sales-executive/add-lead", "Add a lead"],
  ],
  "Field Executive": [
    ["/test/field-executive", "Today"],
    ["/test/field-executive/map", "Site map"],
    ["/test/field-executive/new-lead", "New site lead"],
    ["/test/field-executive/visits", "My visits and distance"],
    ["/test/field-executive/profile", "My profile"],
  ],
} as const;

for (const [role, screens] of Object.entries(roleScreens)) {
  test(`${role} screens render and share the workspace shell`, async ({ page }) => {
    for (const [path, heading] of screens) {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Appearance" })).toBeVisible();
    }
  });
}

test("Admin creates a team and Sales Executive approves a quotation", async ({ page }) => {
  await page.goto("/test/admin/teams");
  await page.getByRole("button", { name: "Create team", exact: true }).click();
  const team = page.getByRole("dialog", { name: "Create team" });
  await team.getByLabel("Team name").fill("Demo team");
  await team.getByLabel("Team lead").selectOption("sathya");
  await team.getByRole("button", { name: "Create team", exact: true }).click();
  await expect(page.getByText("Demo team created.")).toBeVisible();

  await page.goto("/test/sales-executive/quotations");
  await page.getByRole("button", { name: "Review Q-118", exact: true }).click();
  const review = page.getByRole("dialog", { name: "Review Q-118" });
  await review.getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.getByRole("row").filter({ hasText: "Q-118" })).toContainText("Approved");
});

test("Field Executive date filters and checkout use the shared controls", async ({ page }) => {
  await page.goto("/test/field-executive/visits");
  await page.getByRole("button", { name: "Custom", exact: true }).click();
  const from = page.getByRole("button", { name: "From", exact: true });
  await from.click();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(from).toContainText("5 Dec 2026");

  await page.goto("/test/field-executive");
  await page.getByRole("button", { name: "Check out", exact: true }).click();
  await page.getByRole("dialog", { name: "Check out?" }).getByRole("button", { name: "Check out", exact: true }).click();
  await expect(page.getByRole("button", { name: "Check in", exact: true })).toBeVisible();
});

test("Sales Person opens lead details and the quotation editor", async ({ page }) => {
  await page.goto("/test/sales");
  await expect(page.getByRole("heading", { name: "My leads", exact: true })).toBeVisible();
  await page.getByRole("table").getByRole("button", { name: /^Aarav Builders/ }).click();
  const lead = page.getByRole("dialog", { name: "Aarav Builders" });
  await expect(lead.getByRole("link", { name: "Call" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(lead).toBeHidden();

  const navigation = page.getByRole("navigation", { name: "Workspace navigation" });
  for (const view of ["Follow-ups", "Pipeline", "Customers", "Quotations"]) {
    await navigation.getByRole("button", { name: view, exact: true }).click();
    await expect(page.getByRole("heading", { name: view, exact: true })).toBeVisible();
  }
  await page.getByRole("button", { name: "New quotation", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "New quotation" }).getByLabel("Lead", { exact: true })).toBeVisible();
});

test("the component catalog demonstrates dialog, table, and theme reuse", async ({ page }) => {
  await page.goto("/test/workspaces");
  await page.getByRole("link", { name: "Workspace components" }).click();
  await page.getByRole("button", { name: "Add sample lead" }).click();
  const form = page.getByRole("dialog", { name: "Add sample lead" });
  await form.getByLabel("Lead name").fill("Catalog lead");
  await form.getByLabel("Stage").selectOption("Qualified");
  await form.getByRole("button", { name: "Add sample lead" }).click();
  await expect(page.getByRole("row").filter({ hasText: "Catalog lead" })).toContainText("Qualified");
  await page.getByRole("button", { name: "Appearance" }).click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();
  await expect(page.locator(".app-shell").filter({ has: page.getByRole("heading", { name: "Workspace components" }) }))
    .toHaveAttribute("data-shell-theme", "dark");
});
