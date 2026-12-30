# Test Cases — OrangeHRM

Case matrix mapping scenarios to automated specs. Status: ✅ implemented.

Tag tiers: `@smoke` = critical-path journeys · `@sanity` = quick basic-function
checks · `@regression` = detailed behaviour/contract checks.

| ID | Scenario | Case | Spec | Project | Tag |
|---|---|---|---|---|---|
| TC-01 | SC-01 | Valid login opens dashboard | `tests/login.spec.js` › "@smoke valid credentials open the dashboard" | chromium | @smoke |
| TC-02 | SC-01 | Wrong password rejected | `tests/login.spec.js` › "@regression invalid credentials are rejected: wrong password" | chromium | @regression |
| TC-03 | SC-01 | Unknown user rejected | `tests/login.spec.js` › "@regression invalid credentials are rejected: unknown user" | chromium | @regression |
| TC-04 | SC-01 | Empty credentials stay on login form | `tests/login.spec.js` › "@regression empty credentials keep the user on the login form" | chromium | @regression |
| TC-05 | SC-01 | Logout returns to login page | `tests/login.spec.js` › "@smoke logout returns to the login page" | chromium | @smoke |
| TC-06 | SC-02 | Dashboard widgets render | `tests/dashboard.spec.js` › "@smoke dashboard loads with core widgets" | chromium | @smoke |
| TC-07 | SC-02 | Side navigation reaches core modules | `tests/dashboard.spec.js` › "@sanity side navigation reaches every core module" | chromium | @sanity |
| TC-08 | SC-02 | Quick Launch opens leave module | `tests/dashboard.spec.js` › "@sanity quick launch shortcut opens the leave module" | chromium | @sanity |
| TC-09 | SC-03 | Employee list loads | `tests/pim.spec.js` › "@smoke employee list loads with records" | chromium | @smoke |
| TC-10 | SC-03 | Add employee via UI form | `tests/pim.spec.js` › "@smoke add employee through the UI form" | chromium | @smoke |
| TC-11 | SC-03 | Search filters by unique name | `tests/pim.spec.js` › "@regression search filters the employee list by unique name" | chromium | @regression |
| TC-12 | SC-04 | Leave list loads | `tests/leave.spec.js` › "@smoke leave list loads" | chromium | @smoke |
| TC-13 | SC-04 | Module tabs navigable | `tests/leave.spec.js` › "@sanity module tabs are available and navigable" | chromium | @sanity |
| TC-14 | SC-04 | Apply tab opens apply-leave form | `tests/leave.spec.js` › "@sanity apply tab opens the apply-leave form" | chromium | @sanity |
| TC-15 | SC-05 | Directory loads with cards | `tests/directory.spec.js` › "@smoke directory loads with employee cards" | chromium | @smoke |
| TC-16 | SC-05 | Cards render names/pictures | `tests/directory.spec.js` › "@sanity employee cards render names and profile pictures" | chromium | @sanity |
| TC-17 | SC-06 | Recruitment module reachable | `tests/recruitment.spec.js` › "@sanity module opens from the side navigation" | chromium | @sanity |
| TC-18 | SC-07 | Employees list API envelope | `api-tests/employees.api.spec.js` › "@smoke GET /pim/employees returns the envelope with records" | api | @smoke |
| TC-19 | SC-07 | limit parameter pages results | `api-tests/employees.api.spec.js` › "@sanity GET /pim/employees respects the limit parameter" | api | @sanity |
| TC-20 | SC-07 | POST creates employee | `api-tests/employees.api.spec.js` › "@smoke POST /pim/employees creates an employee" | api | @smoke |
| TC-21 | SC-07 | Unauthenticated → 401 | `api-tests/employees.api.spec.js` › "@regression GET /pim/employees without a session returns 401" | api | @regression |
| TC-22 | SC-07 | Invalid param → 422 contract | `api-tests/employees.api.spec.js` › "@regression invalid query parameter returns the 422 error contract" | api | @regression |
| TC-23 | SC-08 | Action summary groups | `api-tests/dashboard.api.spec.js` › "@smoke action summary returns pending-action groups" | api | @smoke |
| TC-24 | SC-08 | Shortcuts feature flags | `api-tests/dashboard.api.spec.js` › "@sanity shortcuts expose leave/time feature flags" | api | @sanity |
| TC-25 | SC-08 | Leaves-by-date param | `api-tests/dashboard.api.spec.js` › "@sanity employees-on-leave accepts a date parameter" | api | @sanity |
| TC-26 | SC-03 | Empty-name submit blocked by validation | `tests/pim.spec.js` › "@regression empty-name submit is blocked by validation — stays on the form" | chromium | @regression |

> Note: `tests/auth.setup.js` is infrastructure (session persistence), not a
> test case — it runs before both dependent projects.