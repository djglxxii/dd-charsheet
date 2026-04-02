import { test, expect } from "@playwright/test";
import { createTestCharacter } from "./helpers";

test.describe("Spells Page", () => {
  test.beforeEach(async ({ page }) => {
    // Create a spellcaster for these tests
    await page.goto("/characters/new");

    const nameInput = page.getByLabel(/name/i).first();
    await nameInput.fill("Merlin the Wise");

    const speciesInput = page.getByLabel(/species/i).first();
    if (await speciesInput.isVisible()) await speciesInput.fill("Human");

    const bgInput = page.getByLabel(/background/i).first();
    if (await bgInput.isVisible()) await bgInput.fill("Sage");

    await page.getByRole("button", { name: /next/i }).click();

    // Select Wizard class
    const classInput = page.getByLabel(/class/i).first();
    if (await classInput.isVisible()) await classInput.fill("Wizard");

    await page.getByRole("button", { name: /next/i }).click();
    await page.getByRole("button", { name: /next/i }).click();
    await page.getByRole("button", { name: /next/i }).click();
    await page.getByRole("button", { name: /create/i }).click();
    await page.waitForURL(/\/characters\/.+/);
  });

  test("navigates to spells page", async ({ page }) => {
    await page.getByRole("link", { name: /spells/i }).click();
    await expect(page).toHaveURL(/\/spells/);
    await expect(page.getByText(/spells/i)).toBeVisible();
  });

  test("can open add spell form", async ({ page }) => {
    await page.getByRole("link", { name: /spells/i }).click();
    const addButton = page.getByRole("button", { name: /add spell/i });
    if (await addButton.isVisible()) {
      await addButton.click();
      await expect(page.getByText(/add spell|new spell/i)).toBeVisible();
    }
  });

  test("spell slot tracker is visible for wizard", async ({ page }) => {
    await page.getByRole("link", { name: /spells/i }).click();
    // Wizard at level 1 has 2 first-level spell slots
    await expect(page.getByText(/spell slot|1st/i)).toBeVisible();
  });
});
