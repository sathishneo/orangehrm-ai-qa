# OrangeHRM AI-QA — Playwright Automation Framework

UI + API test automation for **OrangeHRM** (verified against the public demo,
OS 5.9.1) built on **Playwright Test** with a Page Object Model,
fixture-injected page objects, storage-state authentication and
Jenkins-ready reporting.

## Project layout

```
orangehrm-ai-qa/
├── api-tests/              # API specs (project: api) — /web/index.php/api/v2
├── auth/                   # storageState artifacts (gitignored, .gitkeep tracked)
├── docs/                   # all QA documentation: architecture, requirements,
│                           #   test plan, scenarios, test cases
├── fixtures/               # extended Playwright test fixture (POM injection)
├── pages/                  # Page Object Models (one class per module)
├── reports/                # HTML report output (reports/html)
├── test-data/              # JSON datasets (credentials, employees)
├── test-results/           # JUnit XML + failure artifacts
├── tests/                  # UI specs + auth.setup.js (project: chromium)
├── utils/                  # config, data factory, API client, data loaders
├── .env.dev                # per-environment baselines selected via the
├── .env.qa                 # ENVIRONMENT variable (dev|qa|preprod, default qa);
├── .env.preprod            # personal overrides go in gitignored .env
├── Jenkinsfile             # Windows Jenkins pipeline
├── package.json            # scripts + @playwright/test (only dependency)
└── playwright.config.js    # 3 projects: setup → chromium + api
```

## Quick start

```bash
npm ci                            # install dependencies
npx playwright install chromium   # install browser (once per machine)

npm test                          # full suite (setup + UI + API)
npm run test:smoke                # @smoke-tagged tests only (critical path)
npm run test:sanity               # @sanity-tagged tests only (basic checks)
npm run test:regression           # @regression-tagged tests only (detailed)
npm run test:ui                   # chromium (UI) project only
npm run test:api                  # api project only
npm run test:headed               # watch UI tests run
npm run report                    # open the HTML report (reports/html)
```

## Configuration

Everything is env-overridable — **no dotenv dependency**; `utils/config.js`
parses env files itself. Resolution order (highest precedence wins):

1. real environment variables (shell / Jenkins job environment)
2. `.env` — local personal overrides (gitignored)
3. `.env.<ENVIRONMENT>` — committed per-environment baseline
4. built-in defaults (public demo instance)

`ENVIRONMENT` picks the baseline file — `dev`, `qa` (default) or `preprod`:

```bash
npm test                              # qa baseline (default)
ENVIRONMENT=preprod npm test          # bash / CI
$env:ENVIRONMENT='preprod'; npm test  # PowerShell
```

| File | Purpose |
|---|---|
| `.env.dev` | local-development baseline |
| `.env.qa` | QA baseline — public demo (default) |
| `.env.preprod` | pre-production baseline (update placeholders) |

| Variable | Default | Purpose |
|---|---|---|
| `ENVIRONMENT` | `qa` | Selects the `.env.<name>` baseline |
| `ORANGEHRM_BASE_URL` | `https://opensource-demo.orangehrmlive.com` | Instance under test |
| `ORANGEHRM_USERNAME` | `Admin` (from `test-data/users.json`) | Login user |
| `ORANGEHRM_PASSWORD` | `admin123` (from `test-data/users.json`) | Login password |
| `ORANGEHRM_AUTH_FILE` | `auth/orangehrm-admin.json` | storageState location (dev/preprod baselines use their own files) |

## Architecture (summary)

- **setup** project performs one real UI login and saves the session
  (`storageState`); **chromium** (UI) and **api** projects depend on it and
  start authenticated — no repeated logins.
- **POM**: one class per module in `pages/`, role/accessible-name based
  locators; page objects are injected via `fixtures/test.js`.
- **API layer**: `utils/api-client.js` wraps the JSON:API-style endpoints
  (`{ data, meta, rels }`); specs live in `api-tests/`.
- **Data**: JSON datasets in `test-data/` + unique-data factories in
  `utils/data-factory.js` so repeated runs never collide on the shared demo.
- **Reporting**: `list` + HTML (`reports/html`) + JUnit (`test-results/junit.xml`)
  for Jenkins test-trend graphs.

See `docs/architecture.md` for the full design document.

## CI (Jenkins)

`Jenkinsfile` (Windows agents, `bat` steps): Clean → Checkout → Verify Tools →
`npm ci` → install browsers → run tests → publish JUnit + HTML + archive
artifacts. Reports only publish when cleanup succeeded and tests actually
started (guard flags pattern).

### Build parameters

The pipeline is parameterized — pick values under **Build with Parameters**:

| Parameter | Choices | Effect |
|---|---|---|
| `ENVIRONMENT` | `qa` (default) · `dev` · `preprod` | Selects the `.env.<name>` baseline that `utils/config.js` loads |
| `SUITE` | `ALL` (default) · `SMOKE` · `SANITY` · `REGRESSION` | `ALL` runs the full suite; the others append `--grep @smoke` / `@sanity` / `@regression` |

Jenkins registers the parameters on the **first run** with the updated
Jenkinsfile (until then the defaults above apply); the resolved choice is
echoed in the build log (`Suite: … | Command: … | Environment: …`).

### Jenkins job setup

One-time configuration for the pipeline job (e.g. `orangehrm-ai-qa`):

1. **New Item** → name → **Pipeline** type.
2. **Pipeline** section → Definition: **Pipeline script from SCM**
   - SCM: **Git**
   - Repository URL: `https://github.com/sathishneo/orangehrm-ai-qa.git`
   - Credentials: *None* (public repository)
   - Branch: `*/main`
   - Script Path: `Jenkinsfile`
3. **Required plugins**: Git + Pipeline (suggested-plugin set), **HTML
   Publisher** (for the `publishHTML` step) and **JUnit** (test-trend graph
   from `test-results/junit.xml`).
4. No job-level environment variables are required — the `ENVIRONMENT`
   parameter selects the `.env.<name>` baseline and `utils/config.js`
   falls back to `test-data/users.json` defaults. For per-job overrides,
   uncomment the `ORANGEHRM_*` entries in the Jenkinsfile `environment {}`
   block (real env vars beat the `.env` files).
5. Optional: **Poll SCM** trigger `H/5 * * * *` for build-on-push behavior
   (webhooks require a publicly reachable Jenkins instance).

## QA documentation

All planning artifacts live in `docs/` alongside the architecture document:

- `docs/architecture.md` — framework design (layers, auth, API contract)
- `docs/requirements.md` — functional + non-functional requirements
  (FR/NFR traceability)
- `docs/test-plan.md` — scope, approach, risks, entry/exit criteria
- `docs/test-scenarios.md` — scenario catalog (SC-xx) per module
- `docs/test-cases.md` — case matrix (TC-xx) mapped to specs, projects
  and tags

Keep these in sync as coverage grows: new scenario → new case row → new spec.

## Notes & known limitations

- The public demo is **shared**: the add-employee specs create records
  (unique names via factories). Cleanup (DELETE) is not supported by the
  demo API (verified: `405`), so test data accumulates — acceptable for a
  demo instance; use a dedicated instance for heavier suites.
- Official OAuth2 REST API v2 (`/oauth/token`) is **not exposed** on the
  public demo; API tests use the session-cookie endpoints the UI itself
  consumes (`/web/index.php/api/v2/...`). `utils/api-client.js` stays
  compatible with a self-hosted instance that enables OAuth2.