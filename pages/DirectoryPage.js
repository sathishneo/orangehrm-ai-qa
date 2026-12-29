/**
 * Page Object: Directory module (/web/index.php/directory/viewDirectory).
 *
 * Verified against OrangeHRM OS 5.9.1: shows a "Directory" heading (h5), a
 * "(N) Records Found" counter and a grid of employee cards, each with a
 * "Profile Picture" image, the employee name and (when available) job title,
 * sub unit and location.
 */
export class DirectoryPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Directory', level: 5 });
    this.moduleHeading = page.getByRole('heading', { name: 'Directory', level: 6 });
    this.recordsFound = page.getByText(/\(\d+\)\s*Records Found/);
    this.employeeCards = page.getByRole('img', { name: 'Profile Picture' });
  }

  async goto() {
    await this.page.goto('/web/index.php/directory/viewDirectory');
  }

  /**
   * The directory card whose visible text contains the given employee name.
   * Chained filters + .last() select the deepest matching div (the card
   * itself) instead of the outermost page-level container .first() returns.
   */
  cardByName(name) {
    return this.page
      .locator('div')
      .filter({ has: this.page.getByText(name, { exact: false }) })
      .filter({ has: this.page.getByRole('img', { name: 'Profile Picture' }) })
      .last();
  }
}