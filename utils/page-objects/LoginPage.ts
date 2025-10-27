import { Page, Locator } from '@playwright/test';

/**
 * Login Page Object Model
 * Encapsulates login page interactions and selectors
 */
export class LoginPage {
  readonly page: Page;
  
  // Selectors
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly ssoLoginButton: Locator;
  readonly googleButton: Locator;
  readonly microsoftButton: Locator;
  readonly oktaButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Initialize locators
    this.usernameInput = page.locator('input[name="username"], input[type="email"]').first();
    this.passwordInput = page.locator('input[name="password"], input[type="password"]').first();
    this.loginButton = page.locator('button:has-text("Login"), button[type="submit"]').first();
    this.ssoLoginButton = page.locator('button:has-text("SSO"), [data-testid="sso-login"]').first();
    this.googleButton = page.locator('button:has-text("Google"), [data-provider="google"]').first();
    this.microsoftButton = page.locator('button:has-text("Microsoft"), button:has-text("Azure AD")').first();
    this.oktaButton = page.locator('button:has-text("Okta"), [data-provider="okta"]').first();
    this.errorMessage = page.locator('.error, .alert, [role="alert"]').first();
  }

  /**
   * Navigate to login page
   */
  async goto() {
    await this.page.goto('/login');
  }

  /**
   * Check if on login page
   */
  async isOnLoginPage() {
    await this.page.waitForURL(/\/login/, { timeout: 5000 });
  }

  /**
   * Click SSO login button
   */
  async clickSsoLogin() {
    await this.ssoLoginButton.click();
  }

  /**
   * Click Google SSO button
   */
  async clickGoogleLogin() {
    await this.googleButton.click();
  }

  /**
   * Click Microsoft SSO button
   */
  async clickMicrosoftLogin() {
    await this.microsoftButton.click();
  }

  /**
   * Click Okta SSO button
   */
  async clickOktaLogin() {
    await this.oktaButton.click();
  }

  /**
   * Fill credentials and submit
   */
  async loginWithCredentials(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /**
   * Wait for SSO provider page
   */
  async waitForSsoProvider(provider: string) {
    if (provider.toLowerCase() === 'google') {
      await this.page.waitForURL(/accounts\.google\.com/i, { timeout: 15000 });
    } else if (provider.toLowerCase() === 'microsoft' || provider.toLowerCase().includes('azure')) {
      await this.page.waitForURL(/login\.microsoftonline\.com/i, { timeout: 15000 });
    } else if (provider.toLowerCase() === 'okta') {
      await this.page.waitForURL(/okta\.com/i, { timeout: 15000 });
    }
  }

  /**
   * Check if error message is visible
   */
  async hasErrorMessage() {
    return await this.errorMessage.isVisible();
  }

  /**
   * Get error message text
   */
  async getErrorMessage() {
    return await this.errorMessage.textContent();
  }
}

