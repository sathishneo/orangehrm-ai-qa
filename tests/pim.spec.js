import { test, expect } from '../fixtures/test.js';
import { buildUiEmployee } from '../utils/data-factory.js';

/** PIM module coverage: employee list, add-employee flow and search. */
test.describe('PIM', () => {
  test('@smoke employee list loads with records', async ({ pimPage, page }) => {
    await pimPage.gotoEmployeeList();

    await expect(page).toHaveURL(/pim\/viewEmployeeList/);
    await expect(pimPage.employeeTable).toBeVisible();
    await expect(pimPage.recordsFound).toContainText(/\(\d+\)\s*Records Found/);
    await expect(pimPage.addButton).toBeVisible();
    /* Pagination is NOT asserted: OrangeHRM only renders the pagination nav
       when records span multiple pages (verified: absent with 9 records).
       Use pimPage.pagination in data-heavy instances if needed. */
  });

  test('@smoke add employee through the UI form', async ({ pimPage, page }) => {
    const employee = buildUiEmployee();

    await pimPage.gotoEmployeeList();
    await pimPage.openAddEmployeeForm();

    await expect(page).toHaveURL(/pim\/addEmployee/);
    await expect(pimPage.formHeading).toBeVisible();

    await pimPage.fillEmployeeDetails(employee);
    await pimPage.saveEmployee();

    /* Verified live (OS 5.9.1): saving lands on the new employee's
       Personal Details page (/pim/viewPersonalDetails/empNumber/N).
       Longer timeout: the shared demo can be slow under load. */
    await expect(page).toHaveURL(/pim\/viewPersonalDetails\/empNumber\/\d+/, {
      timeout: 15_000,
    });

    /* The saved employee is findable in the list via the name filter */
    await pimPage.gotoEmployeeList();
    await pimPage.searchByName(employee.firstName);
    await expect(pimPage.employeeRow(employee.firstName)).toBeVisible();
  });

  test('@regression empty-name submit is blocked by validation — stays on the form', async ({ pimPage, page }) => {
    await pimPage.gotoAddEmployeeForm();

    await expect(pimPage.formHeading).toBeVisible();
    await pimPage.saveEmployee();

    /* Required-field validation prevents navigation: the form stays open */
    await expect(page).toHaveURL(/pim\/addEmployee/);
    await expect(pimPage.formHeading).toBeVisible();
  });

  test('@regression search filters the employee list by unique name', async ({ pimPage }) => {
    const employee = buildUiEmployee();

    await pimPage.gotoEmployeeList();
    await pimPage.searchByName(employee.firstName);

    /* A freshly generated name must not match any pre-existing record */
    await expect(
      pimPage.employeeTable.getByRole('row').filter({ hasText: employee.firstName })
    ).toHaveCount(0);
  });
});