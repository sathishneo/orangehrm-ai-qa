import { test, expect } from '../fixtures/test.js';

/** Recruitment module coverage (smoke-level: module reachability). */
test.describe('Recruitment', () => {
  test('@sanity module opens from the side navigation', async ({ dashboardPage, page }) => {
    await page.goto('/web/index.php/dashboard/index');

    await dashboardPage.navigateToModule('Recruitment');

    await expect(page).toHaveURL(/recruitment/);
    await expect(
      page.getByRole('heading', { name: 'Recruitment', level: 6 })
    ).toBeVisible();
  });
});