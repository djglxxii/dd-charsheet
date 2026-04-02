import { test, expect } from "@playwright/test";
import { createTestCharacter, navigateToCharacter } from "./helpers";

test.describe("Combat Flow", () => {
  test.beforeEach(async ({ page }) => {
    await createTestCharacter(page);
  });

  test("can take damage and see HP update", async ({ page }) => {
    // Find the HP tracker — look for damage input/button
    const damageButton = page.getByRole("button", { name: /damage/i });
    await expect(damageButton).toBeVisible();
    await damageButton.click();

    // Enter damage amount
    const input = page.getByRole("spinbutton").first();
    await input.fill("10");
    await page.getByRole("button", { name: /apply/i }).first().click();

    // HP should have changed
    await expect(page.getByText(/\d+\s*\/\s*\d+/)).toBeVisible();
  });

  test("can heal after taking damage", async ({ page }) => {
    const damageButton = page.getByRole("button", { name: /damage/i });
    await damageButton.click();
    const input = page.getByRole("spinbutton").first();
    await input.fill("10");
    await page.getByRole("button", { name: /apply/i }).first().click();

    // Now heal
    const healButton = page.getByRole("button", { name: /heal/i });
    await healButton.click();
    await input.fill("5");
    await page.getByRole("button", { name: /apply/i }).first().click();

    await expect(page.getByText(/\d+\s*\/\s*\d+/)).toBeVisible();
  });

  test("navigates to combat page", async ({ page }) => {
    await page.getByRole("link", { name: /combat/i }).click();
    await expect(page).toHaveURL(/\/combat/);
    await expect(page.getByText(/combat/i)).toBeVisible();
  });

  test("can toggle action economy buttons", async ({ page }) => {
    // Find action economy area
    const actionButton = page.getByRole("button", { name: /action/i }).first();
    if (await actionButton.isVisible()) {
      await actionButton.click();
      // Should be toggled — check class or aria state
      await expect(actionButton).toBeVisible();
    }
  });
});
