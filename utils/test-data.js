import { readFileSync } from 'node:fs';

/**
 * Test-data loader.
 *
 * Reads the JSON datasets from test-data/ so specs stay declarative and
 * data/code separation is preserved. fs-based loading avoids ESM JSON
 * import-attribute quirks across Node versions.
 */
function readJson(relativePath) {
  return JSON.parse(readFileSync(new URL(relativePath, import.meta.url), 'utf-8'));
}

/** Credentials datasets: valid, invalid and empty login combinations. */
export const users = readJson('../test-data/users.json');

/** Employee datasets used by UI and API specs. */
export const employees = readJson('../test-data/employees.json');