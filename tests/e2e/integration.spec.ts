import { test, expect } from "@playwright/test";
import { createTestCharacter } from "./helpers";

/**
 * 13.6 — Full combat encounter integration test.
 * Walks through: play screen → take damage → conditions → combat page →
 * spells page → inventory page → notes page → short rest.
 */
test.describe("Full Combat Encounter Integration", () => {
  test("plays through a complete session without errors", async ({ page }) => {
    // Create character
    await createTestCharacter(page);
    const characterUrl = page.url();

    // 1. Play screen loads with character name
    await expect(page.getByText("Test Hero")).toBeVisible();

    // 2. HP tracker visible
    await expect(page.getByText(/\d+\s*\/\s*\d+/)).toBeVisible();

    // 3. Take damage
    const damageBtn = page.getByRole("button", { name: /damage/i });
    await expect(damageBtn).toBeVisible();
    await damageBtn.click();
    const amountInput = page.getByRole("spinbutton").first();
    await amountInput.fill("8");
    await page.getByRole("button", { name: /apply/i }).first().click();

    // 4. Navigate to Combat
    await page.getByRole("link", { name: /combat/i }).click();
    await expect(page).toHaveURL(/\/combat/);

    // 5. Navigate to Spells
    await page.getByRole("link", { name: /spells/i }).click();
    await expect(page).toHaveURL(/\/spells/);

    // 6. Navigate to Inventory
    await page.getByRole("link", { name: /inventory/i }).click();
    await expect(page).toHaveURL(/\/inventory/);

    // 7. Navigate to Notes
    await page.getByRole("link", { name: /notes/i }).click();
    await expect(page).toHaveURL(/\/notes/);

    // 8. Navigate back to play screen
    await page.getByRole("link", { name: /play/i }).click();
    await expect(page).toHaveURL(new RegExp(characterUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

    // 9. Open rest dialog and take a short rest
    await page.locator("header").getByRole("button").last().click();
    await expect(page.getByText(/short rest|long rest|take a rest/i)).toBeVisible();

    // Click short rest
    await page.getByText(/short rest/i).first().click();

    // Skip dice (no dice selected = skip)
    const skipButton = page.getByRole("button", { name: /skip/i });
    if (await skipButton.isVisible()) {
      await skipButton.click();
    } else {
      // Press escape to close
      await page.keyboard.press("Escape");
    }

    // 10. Back to play screen — no errors visible
    await expect(page.getByText("Test Hero")).toBeVisible();
    await expect(page.locator("[role='alert']")).toHaveCount(0);
  });

  test("all navigation links work on mobile viewport", async ({ page }) => {
    await createTestCharacter(page);

    const tabs = ["Combat", "Spells", "Inventory", "Notes"];
    for (const tab of tabs) {
      await page.getByRole("link", { name: new RegExp(tab, "i") }).click();
      // No crash — page is visible
      await expect(page.locator("body")).toBeVisible();
    }

    // Return to play
    await page.getByRole("link", { name: /play/i }).click();
    await expect(page.getByText("Test Hero")).toBeVisible();
  });

  test("dice roller opens and rolls", async ({ page }) => {
    await createTestCharacter(page);

    // Open dice roller from header
    const diceButton = page.locator("header").getByRole("button").filter({
      has: page.locator("svg"),
    }).first();
    await diceButton.click();

    // Dice roller sheet should open
    await expect(page.getByText(/dice roller|roll d20/i)).toBeVisible();

    // Roll the d20
    const rollButton = page.getByRole("button", { name: /roll d20/i });
    if (await rollButton.isVisible()) {
      await rollButton.click();
      // A number should appear as result (1-20)
      await expect(page.locator("text=/^[12]?[0-9]$/")).toBeVisible();
    }
  });
});
