import { test, expect } from '../fixtures/test.js';

/** Dashboard & navigation coverage (runs authenticated via storageState). */
test.describe('Dashboard', () => {
  test('@smoke dashboard loads with core widgets', async ({ dashboardPage, page }) => {
    await page.goto('/web/index.php/dashboard/index');

    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.timeAtWorkWidget).toBeVisible();
    await expect(dashboardPage.quickLaunchWidget).toBeVisible();
    await expect(dashboardPage.buzzWidget).toBeVisible();
    await expect(dashboardPage.employeesOnLeaveWidget).toBeVisible();
    await expect(dashboardPage.subUnitDistributionWidget).toBeVisible();
    await expect(dashboardPage.locationDistributionWidget).toBeVisible();
  });

  test('@sanity side navigation reaches every core module', async ({ dashboardPage, page }) => {
    await page.goto('/web/index.php/dashboard/index');

    for (const moduleName of ['PIM', 'Leave', 'Directory', 'Recruitment']) {
      await dashboardPage.navigateToModule(moduleName);
      await expect(page).toHaveURL(new RegExp(`/web/index\\.php/(pim|leave|directory|recruitment)/`));
    }
  });

  test('@sanity quick launch shortcut opens the leave module', async ({ dashboardPage, page }) => {
    await page.goto('/web/index.php/dashboard/index');

    await dashboardPage.applyLeaveShortcut.click();

    await expect(page).toHaveURL(/web\/index\.php\/leave\//);
  });
});