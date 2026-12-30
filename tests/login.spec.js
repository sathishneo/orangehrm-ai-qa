import { test, expect } from '../fixtures/test.js';
import { config } from '../utils/config.js';
import { users } from '../utils/test-data.js';

/**
 * Login screen coverage.
 *
 * The chromium project injects an authenticated storageState, so each test
 * starts from a clean slate (cookies cleared) to exercise the real login flow.
 */
test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
  });

  test('@smoke valid credentials open the dashboard', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.loginAsAdmin(config.credentials);

    await expect(page).toHaveURL(/dashboard\/index/);
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 6 })).toBeVisible();
  });

  for (const invalid of users.invalid) {
    test(`@regression invalid credentials are rejected: ${invalid.label}`, async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.login(invalid.username, invalid.password);

      await expect(loginPage.errorMessage).toBeVisible({ timeout: 10_000 });
      await expect(loginPage.errorMessage).toContainText(/invalid credentials/i);
      await expect(page).toHaveURL(/auth\/login/);
    });
  }

  test('@regression empty credentials keep the user on the login form', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(users.empty.username, users.empty.password);

    await expect(page).toHaveURL(/auth\/login/);
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('@smoke logout returns to the login page', async ({ loginPage, dashboardPage, page }) => {
    await loginPage.goto();
    await loginPage.loginAsAdmin(config.credentials);
    await expect(page).toHaveURL(/dashboard\/index/);

    await dashboardPage.logout();

    await expect(page).toHaveURL(/auth\/login/);
    await expect(loginPage.heading).toBeVisible();
  });
});