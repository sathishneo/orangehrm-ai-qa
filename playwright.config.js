import { defineConfig, devices } from '@playwright/test';
import { config } from './utils/config.js';

/**
 * Playwright configuration for the OrangeHRM AI-QA framework.
 *
 * Projects:
 *  - setup    : logs in once through the UI and persists the session (storageState)
 *  - chromium : UI tests (Page Object Model), reuses the saved session
 *  - api      : API tests against /web/index.php/api/v2, reuses the saved session
 *
 * Environment overrides (see .env.dev / .env.qa / .env.preprod and README):
 *  ORANGEHRM_BASE_URL, ORANGEHRM_USERNAME, ORANGEHRM_PASSWORD, ORANGEHRM_AUTH_FILE
 *  selected via ENVIRONMENT=dev|qa|preprod (default qa).
 *
 * Note: no dotenv dependency — utils/config.js parses these .env files; set
 * real environment variables in CI (Jenkins) or shell sessions to override.
 */
export default defineConfig({
  testDir: './tests',

  /* Run tests in files in parallel */
  fullyParallel: true,

  /* Fail the build on CI if a test.only is accidentally left behind */
  forbidOnly: !!process.env.CI,

  /* The shared demo instance can be flaky; retry twice on CI, once locally */
  retries: process.env.CI ? 2 : 1,

  /* Two workers on CI, auto otherwise */
  workers: process.env.CI ? 2 : undefined,

  /* The public demo is shared and can be slow; give tests headroom */
  timeout: 60_000,

  /* Reporters: console list + HTML (reports/) + JUnit for Jenkins trend graphs */
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'reports/html' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],

  use: {
    baseURL: config.baseURL,

    /* Collect trace on first retry for debugging */
    trace: 'on-first-retry',

    /* Failure evidence */
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testMatch: 'auth.setup.js',
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: config.authFile,
      },
      dependencies: ['setup'],
    },
    {
      name: 'api',
      testDir: './api-tests',
      use: {
        storageState: config.authFile,
      },
      dependencies: ['setup'],
    },
  ],
});