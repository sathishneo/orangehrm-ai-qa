import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { config, getCredentials } from '../utils/config.js';

/**
 * Global setup project (see playwright.config.js):
 * performs one real UI login and persists the session so the `chromium`
 * and `api` projects can start authenticated via storageState — no repeated
 * login steps, and the login page itself is still covered by login.spec.js.
 */
setup('authenticate as admin and persist storage state', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const credentials = getCredentials();

  await loginPage.goto();
  await loginPage.loginAsAdmin(credentials);

  /* Landing on the dashboard proves the session was established */
  await expect(page).toHaveURL(/dashboard\/index/);

  /* Persist cookies/localStorage for the dependent projects */
  await page.context().storageState({ path: config.authFile });
});