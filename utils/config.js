import { users } from './test-data.js';

/**
 * Central runtime configuration for the framework.
 *
 * Resolution order: environment variable -> test-data/users.json default.
 * Specs and the setup project never hard-code credentials or URLs.
 */
export const config = {
  /** Base URL of the OrangeHRM instance under test. */
  baseURL: process.env.ORANGEHRM_BASE_URL || 'https://opensource-demo.orangehrmlive.com',

  /** Credentials consumed by auth.setup.js and the login specs. */
  credentials: {
    username: process.env.ORANGEHRM_USERNAME || users.valid.username,
    password: process.env.ORANGEHRM_PASSWORD || users.valid.password,
  },

  /**
   * Storage-state file written by the setup project and consumed by the
   * chromium + api projects (session reuse — no repeated UI logins).
   */
  authFile: process.env.ORANGEHRM_AUTH_FILE || 'auth/orangehrm-admin.json',
};

/** Convenience accessor so specs spread credentials without touching config shape. */
export function getCredentials() {
  return { ...config.credentials };
}