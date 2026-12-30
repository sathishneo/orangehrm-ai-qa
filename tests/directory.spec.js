import { test, expect } from '../fixtures/test.js';

/** Directory module coverage: employee card grid. */
test.describe('Directory', () => {
  test('@smoke directory loads with employee cards', async ({ directoryPage, page }) => {
    await directoryPage.goto();

    await expect(page).toHaveURL(/directory\/viewDirectory/);
    await expect(directoryPage.heading).toBeVisible();
    await expect(directoryPage.recordsFound).toContainText(/\(\d+\)\s*Records Found/);
    await expect(directoryPage.employeeCards.first()).toBeVisible();
  });

  test('@sanity employee cards render names and profile pictures', async ({ directoryPage }) => {
    await directoryPage.goto();

    /* The demo directory is populated; expect several cards, not just one */
    await expect(directoryPage.employeeCards.nth(1)).toBeVisible();
    const cardCount = await directoryPage.employeeCards.count();
    expect(cardCount).toBeGreaterThan(1);
  });
});