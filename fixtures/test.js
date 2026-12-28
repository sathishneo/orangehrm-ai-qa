import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { PimPage } from '../pages/PimPage.js';
import { LeavePage } from '../pages/LeavePage.js';
import { DirectoryPage } from '../pages/DirectoryPage.js';

/**
 * Extended test fixture for the OrangeHRM framework.
 *
 * Injects Page Object Models so specs stay declarative and all locator
 * knowledge lives in pages/. Specs import { test, expect } from here
 * instead of '@playwright/test'.
 */
export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  pimPage: async ({ page }, use) => {
    await use(new PimPage(page));
  },
  leavePage: async ({ page }, use) => {
    await use(new LeavePage(page));
  },
  directoryPage: async ({ page }, use) => {
    await use(new DirectoryPage(page));
  },
});

export { expect };