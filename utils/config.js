import { existsSync, readFileSync } from 'node:fs';
import { users } from './test-data.js';

/**
 * Central runtime configuration for the framework.
 *
 * Resolution order (highest precedence first):
 *   1. real environment variables (shell / Jenkins job environment)
 *   2. `.env` — local, gitignored personal overrides
 *   3. `.env.<ENVIRONMENT>` — committed per-environment baseline
 *      (ENVIRONMENT: dev | qa | preprod, default qa)
 *   4. built-in defaults below (public demo instance)
 *
 * No dotenv dependency — the .env files are parsed by parseEnvFile below.
 * Specs and the setup project never hard-code credentials or URLs.
 */

/** Parse a simple KEY=VALUE env file (# comments and blank lines skipped). */
function parseEnvFile(fileUrl) {
  const values = {};
  for (const line of readFileSync(fileUrl, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1); // strip one layer of matching quotes
    }
    values[trimmed.slice(0, eq).trim()] = value;
  }
  return values;
}

/** Load an env file if it exists (missing files are silently skipped). */
function loadEnvFile(name) {
  const url = new URL(name, new URL('..', import.meta.url));
  return existsSync(url) ? parseEnvFile(url) : {};
}

/** Named target environment — selects the .env.<name> baseline (default: qa). */
export const environment = process.env.ENVIRONMENT || 'qa';

// Layered file config: per-environment baseline, then local .env overrides.
const fileConfig = {
  ...loadEnvFile(`.env.${environment}`),
  ...loadEnvFile('.env'),
};

/** Resolve one setting: real env var -> env file -> built-in fallback. */
function resolve(key, fallback) {
  return process.env[key] || fileConfig[key] || fallback;
}

export const config = {
  /** Named target environment (dev | qa | preprod — see the .env.* files). */
  environment,

  /** Base URL of the OrangeHRM instance under test. */
  baseURL: resolve('ORANGEHRM_BASE_URL', 'https://opensource-demo.orangehrmlive.com'),

  /** Credentials consumed by auth.setup.js and the login specs. */
  credentials: {
    username: resolve('ORANGEHRM_USERNAME', users.valid.username),
    password: resolve('ORANGEHRM_PASSWORD', users.valid.password),
  },

  /**
   * Storage-state file written by the setup project and consumed by the
   * chromium + api projects (session reuse — no repeated UI logins).
   */
  authFile: resolve('ORANGEHRM_AUTH_FILE', 'auth/orangehrm-admin.json'),
};

/** Convenience accessor so specs spread credentials without touching config shape. */
export function getCredentials() {
  return { ...config.credentials };
}