# Architecture — OrangeHRM AI-QA Framework

## Goals

- Cover the core OrangeHRM modules (Dashboard, PIM, Leave, Directory,
  Recruitment) at UI level and the consuming REST endpoints at API level.
- Keep specs declarative: locator knowledge in POMs, data in JSON/factories,
  assertions in specs.
- Run unattended in Jenkins with trend-capable reporting.

## Layers

```
specs (tests/, api-tests/)          what to verify
   │  imports { test, expect }
fixtures (fixtures/test.js)         dependency injection of page objects
   │  extends base.extend({...})
page objects (pages/)               how to interact with the UI
   │  role/accessible-name locators
utils/                              cross-cutting mechanics
   ├── config.js       env-resolved runtime config (baseURL, creds, authFile)
   ├── test-data.js    JSON dataset loaders (users.json, employees.json)
   ├── data-factory.js unique-data builders (UI + API employees)
   └── api-client.js   OrangeHRM REST wrapper ({ data, meta, rels } envelope)
```

## Authentication strategy

1. `setup` project (`tests/auth.setup.js`) runs one real UI login and calls
   `page.context().storageState({ path: 'auth/orangehrm-admin.json' })`.
2. `chromium` and `api` projects declare `dependencies: ['setup']` and
   `storageState: config.authFile` — they start authenticated.
3. Login specs explicitly clear cookies (`beforeEach`) so they exercise the
   real login flow despite the injected session.
4. The storage-state file is gitignored (`auth/*.json`) — it contains session
   material.

## Test execution model

| Project | testDir | Contents | Purpose |
|---|---|---|---|
| `setup` | `tests/` (testMatch `auth.setup.js`) | 1 test | Persist session |
| `chromium` | `tests/` | `*.spec.js` | UI coverage |
| `api` | `api-tests/` | `*.spec.js` | API coverage |

`fullyParallel` is on; CI gets `forbidOnly`, 2 retries and 2 workers.
Global timeout is 60 s because the shared public demo can be slow.

## API contract (verified live, OS 5.9.1)

- Base path: `{baseURL}/web/index.php/api/v2`
- Envelope: `{ data, meta, rels }` (JSON:API-style)
- `GET /pim/employees` → 200; supports `limit`; `meta.total` = record count
- `POST /pim/employees` `{firstName, middleName, lastName}` → **200** (not
  201) with the created record echoed (`empNumber` assigned)
- `GET /dashboard/employees/action-summary`, `/dashboard/shortcuts`,
  `/dashboard/employees/leaves?date=`, `/buzz/feed` → 200 (widget feeds)
- Unauthenticated → **401** with `{ error: { status: 401, message: 'Session expired' } }`
- Invalid query parameter → **422** with
  `{ error: { status, message, data: { invalidParamKeys } } }`
- `DELETE /pim/employees/{id}` → **405** (not supported on the demo)

> Playwright gotcha (verified): `request.newContext()` inherits the
> project's `storageState`, so "unauthenticated" API tests must force
> `storageState: { cookies: [], origins: [] }`.

## Verified UI behaviours (OS 5.9.1)

- Failed login renders the error inside `role="alert"` ("Invalid
  credentials") — not a `.oxform-error` element.
- Saving the Add Employee form lands on the new employee's Personal
  Details page (`/pim/viewPersonalDetails/empNumber/N`) with a
  "Successfully Saved" toast — not back on the employee list.
- Logout lives in the topbar user dropdown (`menuitem "Logout"`, opened by
  clicking the "profile picture").

## Locator strategy

Prefer `getByRole` + accessible name (verified against the live demo):
`getByRole('textbox', { name: 'Username' })`, `getByRole('button', { name: 'Login' })`,
`getByRole('navigation', { name: 'Sidepanel' })`, `getByRole('menuitem', { name: 'Logout' })`.
Fall back to `getByPlaceholder` only where inputs lack accessible names
(e.g. PIM "Type for hints..." filter). This survives visual redesigns and
aligns with accessibility testing.

## Test-data strategy

- Static datasets: `test-data/*.json` (credentials, employee templates).
- Generated data: `utils/data-factory.js` appends a unique suffix per run —
  required because the demo instance is shared and accumulates records
  (no DELETE support).
- Credentials resolve env-first (`ORANGEHRM_USERNAME/PASSWORD`) so the suite
  can target any instance without code changes.

## Reporting

- `list` reporter for console/CI logs.
- HTML reporter → `reports/html` (published by Jenkins `publishHTML`).
- JUnit reporter → `test-results/junit.xml` (published by Jenkins `junit`
  step for test-trend graphs).
- Failure evidence: trace on first retry, screenshot + video on failure
  (archived as `test-results/**`).

## Extension guide

1. New module → add `pages/<Module>Page.js` (constructor locators + actions),
   register it in `fixtures/test.js`, add `tests/<module>.spec.js`.
2. New endpoint → extend specs in `api-tests/` using `OrangeHrmApiClient`
   (`getJson`/`postJson` return `{ response, body }`).
3. New environment → add a `.env.<name>` baseline (selected via
   `ENVIRONMENT=<name>`) or set `ORANGEHRM_BASE_URL` + credentials as real
   env vars — no code changes needed. Precedence: real env vars > `.env` >
   `.env.<name>` > built-in defaults.
4. Tags: `@smoke` = critical-path journeys, `@sanity` = quick basic-function
   checks, `@regression` = detailed behaviour/contract checks — run via the
   `test:smoke` / `test:sanity` / `test:regression` npm scripts.