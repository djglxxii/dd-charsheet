import type { Page } from "@playwright/test";

/**
 * Creates a minimal test character via the UI wizard and lands on the play screen.
 * Returns the character URL.
 */
export async function createTestCharacter(page: Page): Promise<string> {
  await page.goto("/characters/new");

  // Step 1: Basic Info
  const nameInput = page.getByLabel(/name/i).first();
  await nameInput.fill("Test Hero");

  const speciesInput = page.getByLabel(/species/i).first();
  if (await speciesInput.isVisible()) await speciesInput.fill("Human");

  const bgInput = page.getByLabel(/background/i).first();
  if (await bgInput.isVisible()) await bgInput.fill("Soldier");

  await page.getByRole("button", { name: /next/i }).click();

  // Step 2: Class — fill class name if input exists, otherwise proceed
  const classInput = page.getByLabel(/class/i).first();
  if (await classInput.isVisible()) await classInput.fill("Fighter");
  await page.getByRole("button", { name: /next/i }).click();

  // Step 3: Ability Scores
  await page.getByRole("button", { name: /next/i }).click();

  // Step 4: Proficiencies
  await page.getByRole("button", { name: /next/i }).click();

  // Step 5: Create
  await page.getByRole("button", { name: /create/i }).click();

  // Wait for navigation to character page
  await page.waitForURL(/\/characters\/.+/);
  return page.url();
}

/**
 * Navigates to a specific tab on the character screen.
 */
export async function navigateToCharacter(page: Page, characterUrl: string, tab?: string) {
  await page.goto(characterUrl);
  if (tab) {
    await page.getByRole("link", { name: new RegExp(tab, "i") }).click();
  }
}
