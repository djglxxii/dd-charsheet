import { test, expect } from "@playwright/test";
import { createTestCharacter } from "./helpers";

test.describe("Rest Workflows", () => {
  test.beforeEach(async ({ page }) => {
    await createTestCharacter(page);
  });

  test("rest dialog opens from play screen", async ({ page }) => {
    // Moon button in header opens rest dialog
    const restButton = page.getByRole("button", { name: /rest/i }).or(
      page.locator("button").filter({ has: page.locator("svg") }).nth(1)
    );

    // Find moon icon button (first icon button after the dice button)
    const headerButtons = page.locator("header button");
    const count = await headerButtons.count();
    expect(count).toBeGreaterThan(0);

    // Click the moon/rest button — it's in the header actions
    await page.locator("header").getByRole("button").last().click();

    // Rest dialog or sheet should appear
    await expect(page.getByText(/short rest|long rest|take a rest/i)).toBeVisible();
  });

  test("long rest sheet shows rest options", async ({ page }) => {
    // Open rest dialog
    await page.locator("header").getByRole("button").last().click();
    await expect(page.getByText(/short rest/i)).toBeVisible();
    await expect(page.getByText(/long rest/i)).toBeVisible();
  });

  test("long rest can be applied", async ({ page }) => {
    // First take some damage so long rest has effect
    const damageBtn = page.getByRole("button", { name: /damage/i });
    if (await damageBtn.isVisible()) {
      await damageBtn.click();
      const input = page.getByRole("spinbutton").first();
      await input.fill("10");
      await page.getByRole("button", { name: /apply/i }).first().click();
    }

    // Open rest
    await page.locator("header").getByRole("button").last().click();
    await page.getByText(/long rest/i).first().click();

    // Should show long rest confirmation
    await expect(page.getByRole("button", { name: /take long rest/i })).toBeVisible();
    await page.getByRole("button", { name: /take long rest/i }).click();

    // Dialog should close
    await expect(page.getByText(/take long rest/i)).not.toBeVisible({ timeout: 3000 });
  });
});
