import { test, expect } from '@playwright/test';

/**
 * SSO Authentication Tests
 * 
 * This test suite covers Single Sign-On authentication flows including:
 * - User login via SSO
 * - Session management
 * - Token validation
 * - Multiple authentication providers
 */

test.describe('SSO Authentication', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to the login page before each test
    await page.goto('/login');
  });

  test('should successfully login via SSO', async ({ page }) => {
    // Wait for and click SSO login button
    const ssoButton = page.locator('button:has-text("Login with SSO"), button:has-text("Sign in with SSO"), [data-testid="sso-login"]').first();
    await expect(ssoButton).toBeVisible();
    await ssoButton.click();

    // Wait for SSO provider page to load
    await page.waitForURL(/auth|login|sso/i, { timeout: 10000 });
    
    // Fill in SSO credentials (adjust selectors based on your SSO provider)
    await page.fill('input[name="username"], input[type="email"]', 'test-user@example.com');
    await page.fill('input[name="password"], input[type="password"]', 'test-password');
    
    // Submit the form
    const submitButton = page.locator('button[type="submit"], input[type="submit"]').first();
    await submitButton.click();

    // Wait for redirect back to the application
    await page.waitForURL(/\/(dashboard|home|app)/, { timeout: 10000 });
    
    // Verify user is logged in
    const userMenu = page.locator('[data-testid="user-menu"], .user-menu').first();
    await expect(userMenu).toBeVisible();
  });

  test('should handle SSO login failure', async ({ page }) => {
    const ssoButton = page.locator('button:has-text("Login with SSO"), button:has-text("Sign in with SSO"), [data-testid="sso-login"]').first();
    await ssoButton.click();

    await page.waitForURL(/auth|login|sso/i, { timeout: 10000 });
    
    // Enter invalid credentials
    await page.fill('input[name="username"], input[type="email"]', 'invalid-user@example.com');
    await page.fill('input[name="password"], input[type="password"]', 'wrong-password');
    await page.locator('button[type="submit"], input[type="submit"]').first().click();

    // Verify error message is displayed
    await expect(
      page.locator('.error, .alert, [role="alert"]').first()
    ).toBeVisible({ timeout: 5000 });
  });

  test('should preserve session after page reload', async ({ page }) => {
    // Login via SSO
    const ssoButton = page.locator('button:has-text("Login with SSO"), button:has-text("Sign in with SSO"), [data-testid="sso-login"]').first();
    await ssoButton.click();
    
    await page.waitForURL(/auth|login|sso/i, { timeout: 10000 });
    await page.fill('input[name="username"], input[type="email"]', 'test-user@example.com');
    await page.fill('input[name="password"], input[type="password"]', 'test-password');
    await page.locator('button[type="submit"], input[type="submit"]').first().click();
    await page.waitForURL(/\/(dashboard|home|app)/, { timeout: 10000 });

    // Save authentication state
    await page.context().storageState({ path: 'tests/.auth/user.json' });

    // Reload the page
    await page.reload();

    // Verify user is still logged in
    const userMenu = page.locator('[data-testid="user-menu"], .user-menu').first();
    await expect(userMenu).toBeVisible();
  });

  test('should logout successfully', async ({ page }) => {
    // Login first
    const ssoButton = page.locator('button:has-text("Login with SSO"), button:has-text("Sign in with SSO"), [data-testid="sso-login"]').first();
    await ssoButton.click();
    
    await page.waitForURL(/auth|login|sso/i, { timeout: 10000 });
    await page.fill('input[name="username"], input[type="email"]', 'test-user@example.com');
    await page.fill('input[name="password"], input[type="password"]', 'test-password');
    await page.locator('button[type="submit"], input[type="submit"]').first().click();
    await page.waitForURL(/\/(dashboard|home|app)/, { timeout: 10000 });

    // Click logout
    await page.locator('button:has-text("Logout"), button:has-text("Sign out"), [data-testid="logout"]').first().click();
    
    // Verify redirect to login page
    await page.waitForURL(/\/login/, { timeout: 10000 });
    
    // Verify login button is visible
    const loginButton = page.locator('button:has-text("Login")').first();
    await expect(loginButton).toBeVisible();
  });

  test('should handle expired session', async ({ page, context }) => {
    // Manually set an expired token
    await context.addCookies([{
      name: 'auth_token',
      value: 'expired-token',
      domain: 'localhost',
      path: '/',
    }]);

    await page.goto('/dashboard');
    
    // Should redirect to login
    await page.waitForURL(/\/login/, { timeout: 10000 });
  });
});

