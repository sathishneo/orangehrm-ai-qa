/**
 * Page Object: Leave module — Leave List (/web/index.php/leave/viewLeaveList).
 *
 * Verified against OrangeHRM OS 5.9.1: the module banner shows "Leave" (h6),
 * the list page shows "Leave List" (h5) with topbar tabs Apply, My Leave,
 * Entitlements, Reports, Configure and Leave List, plus a records table that
 * can show a "No Records Found" empty state.
 */
export class LeavePage {
  constructor(page) {
    this.page = page;
    this.moduleHeading = page.getByRole('heading', { name: 'Leave', level: 6 });
    this.heading = page.getByRole('heading', { name: 'Leave List', level: 5 });
    this.leaveTable = page.getByRole('table');
    this.emptyState = page.getByText('No Records Found');

    /* Topbar module tabs */
    this.applyTab = page.getByRole('link', { name: 'Apply', exact: true });
    this.myLeaveTab = page.getByRole('link', { name: 'My Leave', exact: true });
    this.leaveListTab = page.getByRole('link', { name: 'Leave List', exact: true });
  }

  /** Enters the Leave module (redirects to the Leave List). */
  async goto() {
    await this.page.goto('/web/index.php/leave/viewLeaveModule');
  }

  async openApplyLeave() {
    await this.applyTab.click();
  }

  async openMyLeave() {
    await this.myLeaveTab.click();
  }

  async openLeaveList() {
    await this.leaveListTab.click();
  }
}