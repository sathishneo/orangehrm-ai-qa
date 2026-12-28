/**
 * Page Object: PIM module — Employee List (/web/index.php/pim/viewEmployeeList)
 * and the Add Employee form (/web/index.php/pim/addEmployee).
 *
 * Verified against OrangeHRM OS 5.9.1: the list exposes filters (Employee
 * Name, Employee Id, Employment Status, Include, Supervisor Name, Job Title,
 * Sub Unit), Reset/Search buttons, an "Add" button and a "(N) Records Found"
 * counter above a sortable table. The pagination nav ("Pagination Navigation")
 * only renders when records span multiple pages. The Add Employee form has
 * First/Middle/Last Name textboxes, a pre-filled Employee Id, a "Create Login
 * Details" checkbox and Cancel/Save buttons.
 */
export class PimPage {
  constructor(page) {
    this.page = page;
    this.moduleHeading = page.getByRole('heading', { name: 'PIM', level: 6 });

    /* Employee List — filters & actions */
    this.employeeNameFilter = page.getByPlaceholder('Type for hints...').first();
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.recordsFound = page.getByText(/\(\d+\)\s*Records Found/);
    this.employeeTable = page.getByRole('table');
    this.pagination = page.getByRole('navigation', { name: 'Pagination Navigation' });

    /* Add Employee form */
    this.formHeading = page.getByRole('heading', { name: 'Add Employee', level: 6 });
    this.firstName = page.getByRole('textbox', { name: 'First Name' });
    this.middleName = page.getByRole('textbox', { name: 'Middle Name' });
    this.lastName = page.getByRole('textbox', { name: 'Last Name' });
    this.employeeId = page.getByRole('textbox').nth(0);
    this.createLoginDetailsCheckbox = page.getByLabel('Create Login Details');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
  }

  async gotoEmployeeList() {
    await this.page.goto('/web/index.php/pim/viewEmployeeList');
  }

  async gotoAddEmployeeForm() {
    await this.page.goto('/web/index.php/pim/addEmployee');
  }

  /** Opens the Add Employee form from the list via the "Add" button. */
  async openAddEmployeeForm() {
    await this.addButton.click();
  }

  /** Fills the employee name fields of the Add Employee form. */
  async fillEmployeeDetails({ firstName, middleName, lastName }) {
    await this.firstName.fill(firstName);
    if (middleName) await this.middleName.fill(middleName);
    await this.lastName.fill(lastName);
  }

  async saveEmployee() {
    await this.saveButton.click();
  }

  async cancelEmployeeForm() {
    await this.cancelButton.click();
  }

  /** Searches the employee list by (partial) name. */
  async searchByName(name) {
    await this.employeeNameFilter.fill(name);
    await this.searchButton.click();
  }

  async resetFilters() {
    await this.resetButton.click();
  }

  /** Table row containing the given text (e.g. a unique first name). */
  employeeRow(text) {
    return this.employeeTable.getByRole('row').filter({ hasText: text });
  }
}