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
├── docs/                   # architecture documentation
├── fixtures/               # extended Playwright test fixture (POM injection)
├── pages/                  # Page Object Models (one class per module)
├── reports/                # HTML report output (reports/html)
├── requirements/           # functional requirements + traceability
├── screenshots/            # reserved for visual baselines
├── test-cases/             # test case matrix
├── test-data/              # JSON datasets (credentials, employees)
├── test-plans/             # test plans
├── test-results/           # JUnit XML + failure artifacts
├── test-scenarios/         # scenario catalog
├── tests/                  # UI specs + auth.setup.js (project: chromium)
├── utils/                  # config, data factory, API client, data loaders
├── .claude/agents/         # AI-QA agent definitions (planner/generator/healer)
├── Jenkinsfile             # Windows Jenkins pipeline
└── playwright.config.js    # 3 projects: setup → chromium + api
```

## Quick start

```bash
npm ci                            # install dependencies
npx playwright install chromium   # install browser (once per machine)

npm test                          # full suite (setup + UI + API)
npm run test:smoke                # @smoke-tagged tests only
npm run test:ui                   # chromium (UI) project only
npm run test:api                  # api project only
npm run test:headed               # watch UI tests run
npm run report                    # open the HTML report (reports/html)
```

## Configuration

Everything is env-overridable (see `.env.example`; set real environment
variables in CI/shell — no dotenv dependency):

| Variable | Default | Purpose |
|---|---|---|
| `ORANGEHRM_BASE_URL` | `https://opensource-demo.orangehrmlive.com` | Instance under test |
| `ORANGEHRM_USERNAME` | `Admin` (from `test-data/users.json`) | Login user |
| `ORANGEHRM_PASSWORD` | `admin123` (from `test-data/users.json`) | Login password |
| `ORANGEHRM_AUTH_FILE` | `auth/orangehrm-admin.json` | storageState location |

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

## AI-QA workflow

`.claude/agents/` defines three agents used to extend coverage:

- **test-planner** — turns requirements/features into plans, scenarios, cases
- **test-generator** — scaffolds POMs/specs following repo conventions
- **test-healer** — triages failures and repairs specs/POMs

They consume/produce the markdown artifacts in `requirements/`,
`test-plans/`, `test-scenarios/` and `test-cases/`.

## Notes & known limitations

- The public demo is **shared**: the add-employee specs create records
  (unique names via factories). Cleanup (DELETE) is not supported by the
  demo API (verified: `405`), so test data accumulates — acceptable for a
  demo instance; use a dedicated instance for heavier suites.
- Official OAuth2 REST API v2 (`/oauth/token`) is **not exposed** on the
  public demo; API tests use the session-cookie endpoints the UI itself
  consumes (`/web/index.php/api/v2/...`). `utils/api-client.js` stays
  compatible with a self-hosted instance that enables OAuth2.