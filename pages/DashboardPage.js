/**
 * Page Object: post-login Dashboard (/web/index.php/dashboard/index) plus the
 * shared side navigation and topbar user menu used across all modules.
 *
 * Verified against OrangeHRM OS 5.9.1: side-panel modules include Admin, PIM,
 * Leave, Time, Recruitment, My Info, Performance, Dashboard, Directory,
 * Maintenance, Claim, Buzz; dashboard widgets include Time at Work,
 * Quick Launch, Buzz Latest Posts, Employees on Leave Today and the two
 * Employee Distribution charts.
 */
export class DashboardPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Dashboard', level: 6 });
    this.sideNav = page.getByRole('navigation', { name: 'Sidepanel' });
    /* Scoped to the topbar (banner): dashboard widgets can render other
       imgs with alt "profile picture", which would cause a strict-mode
       violation on an unscoped locator (verified in a failed run). */
    this.profilePicture = page
      .getByRole('banner')
      .getByRole('img', { name: 'profile picture' });

    /* Dashboard widgets */
    this.timeAtWorkWidget = page.getByText('Time at Work', { exact: true });
    this.quickLaunchWidget = page.getByText('Quick Launch', { exact: true });
    this.buzzWidget = page.getByText('Buzz Latest Posts', { exact: true });
    this.employeesOnLeaveWidget = page.getByText('Employees on Leave Today', { exact: true });
    this.subUnitDistributionWidget = page.getByText('Employee Distribution by Sub Unit', { exact: true });
    this.locationDistributionWidget = page.getByText('Employee Distribution by Location', { exact: true });

    /* Quick Launch shortcuts */
    this.assignLeaveShortcut = page.getByRole('button', { name: 'Assign Leave' });
    this.leaveListShortcut = page.getByRole('button', { name: 'Leave List' });
    this.timesheetsShortcut = page.getByRole('button', { name: 'Timesheets' });
    this.applyLeaveShortcut = page.getByRole('button', { name: 'Apply Leave' });
    this.myLeaveShortcut = page.getByRole('button', { name: 'My Leave' });
    this.myTimesheetShortcut = page.getByRole('button', { name: 'My Timesheet' });

    /* Topbar user menu (opens on profile picture click) */
    this.changePasswordMenuItem = page.getByRole('menuitem', { name: 'Change Password' });
    this.logoutMenuItem = page.getByRole('menuitem', { name: 'Logout' });
  }

  /** Side-panel module link, e.g. sideNavLink('PIM'). */
  sideNavLink(moduleName) {
    return this.sideNav.getByRole('link', { name: moduleName, exact: true });
  }

  /** Navigates to a module through the side navigation (Admin, PIM, Leave, ...). */
  async navigateToModule(moduleName) {
    await this.sideNavLink(moduleName).click();
  }

  /** Opens the topbar user dropdown menu. */
  async openUserMenu() {
    await this.profilePicture.click();
  }

  /** Logs the current user out and lands back on the login page. */
  async logout() {
    await this.openUserMenu();
    await this.logoutMenuItem.click();
  }
}