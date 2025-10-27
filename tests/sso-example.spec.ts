import { test, expect } from '@playwright/test';
import { LoginPage } from '../utils/page-objects/LoginPage';
import { DashboardPage } from '../utils/page-objects/DashboardPage';
import { login, logout, verifyAuthenticated, verifyLoggedOut } from '../utils/auth';

/**
 * Example Test Suite Using Page Objects
 * 
 * This demonstrates how to use the Page Object Model pattern
 * for cleaner and more maintainable test code.
 */
test.describe('SSO Authentication with Page Objects', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to login page before each test
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.isOnLoginPage();
  });

  test('should login and access dashboard using page objects', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    
    // Click SSO login button
    await loginPage.clickSsoLogin();
    
    // Wait for SSO provider page and perform login
    // This would be customized based on your actual SSO flow
    await loginPage.waitForSsoProvider('generic');
    
    // Fill credentials (this will be replaced by your actual SSO flow)
    await page.fill('input[name="username"]', 'test-user@example.com');
    await page.fill('input[name="password"]', 'test-password');
    await page.click('button[type="submit"]');
    
    // Wait for redirect to dashboard
    await dashboardPage.isOnDashboard();
    
    // Verify user is authenticated
    await dashboardPage.verifyLoggedIn();
    
    // Verify welcome message
    const welcomeMessage = await dashboardPage.getWelcomeMessage();
    expect(welcomeMessage).toBeTruthy();
  });

  test('should logout successfully using page objects', async ({ page }) => {
    // Login first
    await login(page);
    await verifyAuthenticated(page);
    
    const dashboardPage = new DashboardPage(page);
    
    // Logout
    await dashboardPage.logout();
    
    // Verify logged out
    await verifyLoggedOut(page);
  });

  test('should handle multiple SSO providers', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    // Verify SSO providers are available
    await expect(loginPage.googleButton).toBeVisible();
    await expect(loginPage.microsoftButton).toBeVisible();
    await expect(loginPage.oktaButton).toBeVisible();
  });

  test('should handle failed login with error message', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    // Attempt login with invalid credentials
    await loginPage.clickSsoLogin();
    
    // This is a placeholder - customize based on your SSO flow
    await page.waitForURL(/auth|login|sso/i, { timeout: 10000 });
    await page.fill('input[name="username"]', 'invalid-user@example.com');
    await page.fill('input[name="password"]', 'wrong-password');
    await page.click('button[type="submit"]');
    
    // Wait for error
    await page.waitForTimeout(2000);
    
    // For page object approach, you could add error checking
    // const hasError = await loginPage.hasErrorMessage();
    // expect(hasError).toBe(true);
  });
});

