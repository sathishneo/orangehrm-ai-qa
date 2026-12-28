/**
 * Page Object: OrangeHRM login screen (/web/index.php/auth/login).
 *
 * Locators verified against OrangeHRM OS 5.9.1 — role/accessible-name based
 * so they survive visual redesigns.
 */
export class LoginPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Login' });
    this.username = page.getByRole('textbox', { name: 'Username' });
    this.password = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    /* Verified live (OS 5.9.1): failed logins render inside role="alert"
       ("Invalid credentials"), not a .oxform-error element */
    this.errorMessage = page.getByRole('alert');
    this.forgotPasswordLink = page.getByText('Forgot your password?');
  }

  async goto() {
    await this.page.goto('/web/index.php/auth/login');
  }

  async login(username, password) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  /** Logs in with configured credentials (env-overridable via utils/config.js). */
  async loginAsAdmin(credentials) {
    await this.login(credentials.username, credentials.password);
  }
}