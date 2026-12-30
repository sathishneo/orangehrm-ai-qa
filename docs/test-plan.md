# Test Plan — OrangeHRM AI-QA

## 1. Scope

**In scope (automated):**
- Authentication: login (valid/invalid/empty), logout, session reuse.
- Dashboard: widget rendering, side-navigation, Quick Launch shortcuts.
- PIM: employee list, add-employee flow, name search/filter.
- Leave: leave list, module tabs, apply-leave entry point.
- Directory: employee card grid rendering.
- Recruitment: module reachability (smoke).
- API: PIM employees (list/pagination/create/auth/error contract),
  dashboard feeds (action summary, shortcuts, leaves-by-date).

**Out of scope (for now):** Time, Performance, Maintenance, Claim, Buzz
modules; visual regression; load testing; OAuth2 flows (demo does not expose
`/oauth/token`).

## 2. Approach

- Page Object Model + fixture injection (`fixtures/test.js`).
- Role/accessible-name locators verified against the live demo (OS 5.9.1).
- Single UI login persisted as `storageState`; UI + API projects reuse it.
- Unique generated test data (factories) because the demo is shared and
  has no DELETE support.
- Tags: `@smoke` = critical path; `@sanity` = quick basic-function checks;
  `@regression` = detailed behaviour/contract checks.

## 3. Environments

Selected via `ENVIRONMENT` (`dev` | `qa` | `preprod`; default `qa`) — each
baseline lives in `.env.<name>`; real env vars (Jenkins/shell) override files.

| Env | Baseline file | Base URL | Credentials | Purpose |
|---|---|---|---|---|
| dev | `.env.dev` | https://opensource-demo.orangehrmlive.com | Admin / admin123 | Local development |
| qa (default) | `.env.qa` | https://opensource-demo.orangehrmlive.com | Admin / admin123 | Smoke + regression |
| preprod | `.env.preprod` | staging URL (update placeholder) | staging account (update placeholder) | Pre-production validation |
| Custom | env vars | `ORANGEHRM_BASE_URL` | `ORANGEHRM_USERNAME/PASSWORD` | Dedicated instances |

## 4. Entry / Exit criteria

**Entry:** demo reachable; `npm ci` + browser install succeed; setup project
can log in and write `auth/orangehrm-admin.json`.

**Exit:** all specs pass (retries allowed on CI); JUnit + HTML reports
published in Jenkins; failure evidence (trace/screenshot/video) archived.

## 5. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Shared demo data drifts (names/counts change) | Assert patterns/regex, not exact counts; unique generated names |
| Demo slowness/flakiness | 60 s timeout, retries (CI=2), trace on first retry |
| No DELETE on demo API | Factories keep records unique; accumulation documented |
| storageState file committed accidentally | Gitignored `auth/*.json` |
| `test.only` left in code | `forbidOnly` on CI |

## 6. Deliverables

- Executable suite: `tests/` (UI) + `api-tests/` (API), 3 config projects.
- Jenkins pipeline with JUnit + HTML publishing.
- Planning artifacts (`docs/`: requirements, test plan, scenarios, cases)
  kept in sync as coverage grows.