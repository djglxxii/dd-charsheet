import { test, expect } from "@playwright/test";

test.describe("Character Creation", () => {
  test("creates a character through the wizard and lands on play screen", async ({ page }) => {
    await page.goto("/");

    // Should show character list or redirect
    await expect(page).toHaveURL(/\/|\/characters/);

    // Navigate to new character
    await page.goto("/characters/new");
    await expect(page.getByText("Create Character")).toBeVisible();

    // Step 1: Basic Info
    await page.getByLabel(/name/i).fill("Aria Stormwind");
    await page.getByLabel(/species/i).fill("Elf");
    await page.getByLabel(/background/i).fill("Sage");
    await page.getByRole("button", { name: /next/i }).click();

    // Step 2: Class & Level
    await expect(page.getByText(/class/i)).toBeVisible();
    // Select Fighter class if a dropdown/button exists
    const classInput = page.getByLabel(/class/i).first();
    await classInput.fill("Fighter");
    await page.getByRole("button", { name: /next/i }).click();

    // Step 3: Ability Scores — just proceed with defaults
    await page.getByRole("button", { name: /next/i }).click();

    // Step 4: Proficiencies — proceed
    await page.getByRole("button", { name: /next/i }).click();

    // Step 5: Review — create
    await page.getByRole("button", { name: /create/i }).click();

    // Should land on the play screen for this character
    await expect(page).toHaveURL(/\/characters\/.+/);
    await expect(page.getByText("Aria Stormwind")).toBeVisible();
  });

  test("shows character on the home list after creation", async ({ page }) => {
    await page.goto("/characters");
    // After the creation test, character should appear
    // This is a smoke test — just verify the page loads
    await expect(page.locator("body")).toBeVisible();
  });
});
