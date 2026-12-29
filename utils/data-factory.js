import { employees } from './test-data.js';

/**
 * Test-data factories.
 *
 * Base names come from test-data/employees.json (data/code separation);
 * generated data is unique per run so repeated executions against the
 * shared public demo instance never collide with existing records.
 */

/** Short unique suffix, e.g. "lx4k2q7b3fz". */
export function uniqueSuffix() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

/** Builds a unique employee payload for the Add Employee UI form. */
export function buildUiEmployee(overrides = {}) {
  const suffix = uniqueSuffix();
  const base = employees.ui;
  return {
    firstName: `${base.baseFirstName}${suffix.slice(0, 5)}`,
    middleName: base.middleName,
    lastName: `${base.baseLastName}${suffix.slice(5, 10)}`,
    ...overrides,
  };
}

/** Builds a unique employee payload for the PIM API (POST /pim/employees). */
export function buildApiEmployee(overrides = {}) {
  const suffix = uniqueSuffix();
  const base = employees.api;
  return {
    firstName: `${base.baseFirstName}${suffix.slice(0, 5)}`,
    middleName: base.middleName,
    lastName: `${base.baseLastName}${suffix.slice(5, 10)}`,
    ...overrides,
  };
}