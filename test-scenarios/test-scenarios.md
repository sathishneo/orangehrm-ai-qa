# Test Scenarios — OrangeHRM

Scenario catalog per module. Each scenario maps to one or more automated
cases (see `test-cases/test-cases.md`).

## SC-01 Authentication
- Login with valid credentials lands on the dashboard. `@smoke`
- Login rejects wrong password / unknown user with an error message.
- Empty credentials keep the user on the login form.
- Logout from the topbar user menu returns to the login page. `@smoke`
- Authenticated session is reused across UI and API tests (storageState).

## SC-02 Dashboard
- Dashboard loads with all core widgets (Time at Work, Quick Launch, Buzz,
  Employees on Leave Today, distribution charts). `@smoke`
- Side navigation reaches every core module (PIM, Leave, Directory,
  Recruitment).
- Quick Launch "Apply Leave" shortcut opens the leave module.

## SC-03 PIM (Employees)
- Employee list loads with records counter and table. `@smoke`
- Add Employee form opens from the list; saving persists a uniquely named
  employee findable via search. `@smoke`
- Empty-name submit is blocked by required-field validation (form stays open).
- Name search filters the list (unique term matches nothing pre-existing).

## SC-04 Leave
- Leave List loads with heading and table. `@smoke`
- Module tabs (Apply / My Leave / Leave List) are available and navigable.
- Apply tab opens the apply-leave form.

## SC-05 Directory
- Directory loads with records counter and employee cards. `@smoke`
- Cards render names and profile pictures (multiple cards present).

## SC-06 Recruitment
- Module opens from side navigation with correct heading/URL.

## SC-07 API — PIM Employees
- `GET /pim/employees` returns the `{ data, meta, rels }` envelope with
  records. `@smoke`
- `limit` parameter pages the result set.
- `POST /pim/employees` creates a uniquely named employee (200 + echo). `@smoke`
- Unauthenticated request returns 401.
- Invalid query parameter returns the 422 error contract.

## SC-08 API — Dashboard feeds
- Action summary returns pending-action groups. `@smoke`
- Shortcuts expose leave/time feature flags.
- Employees-on-leave accepts a `date` parameter.