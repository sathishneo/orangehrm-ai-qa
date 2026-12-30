import { test, expect } from '../fixtures/test.js';

/** Leave module coverage: list, tabs and apply-leave entry point. */
test.describe('Leave', () => {
  test('@smoke leave list loads', async ({ leavePage, page }) => {
    await leavePage.goto();

    await expect(page).toHaveURL(/leave\/viewLeaveList/);
    await expect(leavePage.heading).toBeVisible();
    await expect(leavePage.leaveTable).toBeVisible();
  });

  test('@sanity module tabs are available and navigable', async ({ leavePage }) => {
    await leavePage.goto();

    await expect(leavePage.applyTab).toBeVisible();
    await expect(leavePage.myLeaveTab).toBeVisible();
    await expect(leavePage.leaveListTab).toBeVisible();

    await leavePage.openLeaveList();
    await expect(leavePage.heading).toBeVisible();
  });

  test('@sanity apply tab opens the apply-leave form', async ({ leavePage, page }) => {
    await leavePage.goto();
    await leavePage.openApplyLeave();

    await expect(
      page.getByRole('heading', { name: 'Apply Leave' })
    ).toBeVisible();
  });
});