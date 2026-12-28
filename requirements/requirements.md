# Functional Requirements — OrangeHRM QA Scope

Requirements the automated suite validates. Traceability: FR → scenario
(`test-scenarios/test-scenarios.md`) → case (`test-cases/test-cases.md`).

| FR | Requirement | Scenario | Automated coverage |
|---|---|---|---|
| FR-01 | Users can log in with valid credentials and reach the dashboard | SC-01 | TC-01 |
| FR-02 | Invalid credentials are rejected with a visible error | SC-01 | TC-02, TC-03 |
| FR-03 | Empty credentials do not submit the login form | SC-01 | TC-04 |
| FR-04 | Users can log out from the topbar user menu | SC-01 | TC-05 |
| FR-05 | The dashboard renders its core widgets after login | SC-02 | TC-06 |
| FR-06 | Side navigation reaches all core modules | SC-02 | TC-07, TC-17 |
| FR-07 | Quick Launch shortcuts navigate to their modules | SC-02 | TC-08 |
| FR-08 | The employee list displays records with pagination | SC-03 | TC-09 |
| FR-09 | Admins can create an employee via the Add Employee form | SC-03 | TC-10 |
| FR-10 | The employee list can be filtered by name | SC-03 | TC-11 |
| FR-11 | The leave list is displayed for admins | SC-04 | TC-12 |
| FR-12 | Leave module tabs (Apply/My Leave/List) are navigable | SC-04 | TC-13, TC-14 |
| FR-13 | The directory shows employee cards with pictures | SC-05 | TC-15, TC-16 |
| FR-14 | The employees API returns the standard envelope with records | SC-07 | TC-18 |
| FR-15 | The employees API supports result-set limiting | SC-07 | TC-19 |
| FR-16 | The employees API creates employees (POST) | SC-07 | TC-20 |
| FR-17 | The API rejects unauthenticated requests (401) | SC-07 | TC-21 |
| FR-18 | The API returns a structured error for invalid parameters (422) | SC-07 | TC-22 |
| FR-19 | Dashboard feed APIs expose widget data | SC-08 | TC-23, TC-24, TC-25 |

## Non-functional requirements

| NFR | Requirement | How it is met |
|---|---|---|
| NFR-01 | Suite runs unattended in CI | Jenkinsfile + JUnit/HTML reporters |
| NFR-02 | Failures are debuggable | trace on first retry, screenshot/video on failure, archived artifacts |
| NFR-03 | Runs are repeatable on shared data | unique generated data (factories), pattern-based assertions |
| NFR-04 | Credentials are not hardcoded in specs | env-first config (`utils/config.js`) |
| NFR-05 | Session material is not committed | `auth/*.json` gitignored |