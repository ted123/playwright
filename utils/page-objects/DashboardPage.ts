import { Page, Locator, expect } from '@playwright/test';

/**
 * Dashboard Page Object Model
 * Encapsulates dashboard page interactions and selectors
 */
export class DashboardPage {
  readonly page: Page;
  
  // Selectors
  readonly userMenu: Locator;
  readonly userMenuButton: Locator;
  readonly logoutButton: Locator;
  readonly welcomeMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Initialize locators
    this.userMenu = page.locator('[data-testid="user-menu"], .user-menu').first();
    this.userMenuButton = page.locator('[data-testid="user-menu-button"], .user-menu-button').first();
    this.logoutButton = page.locator('button:has-text("Logout"), button:has-text("Sign out"), [data-testid="logout"]').first();
    this.welcomeMessage = page.locator('[data-testid="welcome-message"], .welcome').first();
  }

  /**
   * Navigate to dashboard
   */
  async goto() {
    await this.page.goto('/dashboard');
  }

  /**
   * Verify user is logged in
   */
  async verifyLoggedIn() {
    await expect(this.userMenu).toBeVisible({ timeout: 10000 });
  }

  /**
   * Logout from the application
   */
  async logout() {
    // If there's a user menu, click it first
    if (await this.userMenuButton.isVisible()) {
      await this.userMenuButton.click();
    }
    
    await this.logoutButton.click();
    
    // Wait for redirect to login
    await this.page.waitForURL(/\/login/, { timeout: 10000 });
  }

  /**
   * Get welcome message text
   */
  async getWelcomeMessage() {
    return await this.welcomeMessage.textContent();
  }

  /**
   * Check if on dashboard page
   */
  async isOnDashboard() {
    await this.page.waitForURL(/\/dashboard|\/home|\/app/, { timeout: 5000 });
  }
}

