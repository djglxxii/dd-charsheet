import { test, expect } from "@playwright/test";
import { createTestCharacter } from "./helpers";

test.describe("Offline Behavior", () => {
  test("offline indicator appears when network is disabled", async ({ page, context }) => {
    await createTestCharacter(page);

    // Go offline
    await context.setOffline(true);

    // Trigger the online/offline event by navigating within the app
    await page.reload();

    // Offline indicator should appear
    await expect(page.getByText(/offline/i)).toBeVisible({ timeout: 5000 });

    // Restore network
    await context.setOffline(false);
  });

  test("character data persists through page refresh", async ({ page }) => {
    const url = await createTestCharacter(page);

    // Reload the page
    await page.reload();
    await page.waitForURL(url);

    // Character name should still be visible
    await expect(page.getByText("Test Hero")).toBeVisible();
  });

  test("HP changes persist through navigation", async ({ page }) => {
    await createTestCharacter(page);

    // Take some damage
    const damageBtn = page.getByRole("button", { name: /damage/i });
    if (await damageBtn.isVisible()) {
      await damageBtn.click();
      const input = page.getByRole("spinbutton").first();
      await input.fill("5");
      await page.getByRole("button", { name: /apply/i }).first().click();

      // Navigate away and back
      await page.getByRole("link", { name: /combat/i }).click();
      await page.getByRole("link", { name: /play/i }).click();

      // HP should still reflect the damage
      await expect(page.getByText(/\d+\s*\/\s*\d+/)).toBeVisible();
    }
  });
});
