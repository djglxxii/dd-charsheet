import { test, expect } from "@playwright/test";
import { createTestCharacter } from "./helpers";

test.describe("Inventory", () => {
  test.beforeEach(async ({ page }) => {
    await createTestCharacter(page);
  });

  test("navigates to inventory page", async ({ page }) => {
    await page.getByRole("link", { name: /inventory/i }).click();
    await expect(page).toHaveURL(/\/inventory/);
    await expect(page.getByText(/inventory/i)).toBeVisible();
  });

  test("can open add item form", async ({ page }) => {
    await page.getByRole("link", { name: /inventory/i }).click();
    await page.getByRole("button", { name: /add item/i }).click();
    await expect(page.getByText(/add item|new item/i)).toBeVisible();
  });

  test("can add a custom item", async ({ page }) => {
    await page.getByRole("link", { name: /inventory/i }).click();
    await page.getByRole("button", { name: /add item/i }).click();

    // Fill in item name
    const nameInput = page.getByLabel(/name/i).first();
    await nameInput.fill("Longsword");

    // Submit
    const addButton = page.getByRole("button", { name: /add/i }).last();
    await addButton.click();

    // Item should appear in list
    await expect(page.getByText("Longsword")).toBeVisible({ timeout: 5000 });
  });

  test("currency tracker is visible", async ({ page }) => {
    await page.getByRole("link", { name: /inventory/i }).click();
    await expect(page.getByText(/gold|gp|currency/i)).toBeVisible();
  });
});
