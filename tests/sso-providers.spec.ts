import { test, expect } from '@playwright/test';

/**
 * Tests for different SSO providers (Google, Azure AD, Okta, etc.)
 */

test.describe('SSO Provider Tests', () => {
  
  test('Google SSO login flow', async ({ page }) => {
    await page.goto('/login');
    
    // Click Google SSO button
    const googleButton = page.locator('button:has-text("Google"), button:has-text("Sign in with Google"), [data-provider="google"]').first();
    await expect(googleButton).toBeVisible();
    await googleButton.click();

    // Wait for Google auth page
    await page.waitForURL(/accounts\.google\.com|google\.com\/oauth/i, { timeout: 10000 });
    
    // Fill Google credentials
    await page.fill('input[type="email"]', 'test@gmail.com');
    await page.locator('button:has-text("Next")').first().click();
    await page.fill('input[type="password"]', 'test-password');
    await page.locator('button:has-text("Next")').first().click();

    // Wait for redirect back
    await page.waitForURL(/\/(dashboard|home|app)/, { timeout: 10000 });
  });

  test('Microsoft/Azure AD SSO login flow', async ({ page }) => {
    await page.goto('/login');
    
    const microsoftButton = page.locator('button:has-text("Microsoft"), button:has-text("Azure AD"), [data-provider="microsoft"]').first();
    await expect(microsoftButton).toBeVisible();
    await microsoftButton.click();

    await page.waitForURL(/login\.microsoftonline\.com/i, { timeout: 10000 });
    
    await page.fill('input[type="email"]', 'test@microsoft.com');
    await page.locator('input[type="submit"]').first().click();
    await page.fill('input[type="password"]', 'test-password');
    await page.locator('input[type="submit"]').first().click();

    // Handle "Stay signed in?" prompt
    const staySignedIn = page.locator('input[value="No"]');
    if (await staySignedIn.isVisible()) {
      await staySignedIn.click();
    }

    await page.waitForURL(/\/(dashboard|home|app)/, { timeout: 10000 });
  });

  test('Okta SSO login flow', async ({ page }) => {
    await page.goto('/login');
    
    const oktaButton = page.locator('button:has-text("Okta"), [data-provider="okta"]').first();
    await expect(oktaButton).toBeVisible();
    await oktaButton.click();

    await page.waitForURL(/okta\.com/i, { timeout: 10000 });
    
    await page.fill('input[name="username"]', 'test@example.com');
    await page.fill('input[name="password"]', 'test-password');
    await page.locator('input[type="submit"]').first().click();

    await page.waitForURL(/\/(dashboard|home|app)/, { timeout: 10000 });
  });

  test('should show SSO provider selection', async ({ page }) => {
    await page.goto('/login');
    
    // Verify multiple SSO providers are available
    const providers = [
      'Google',
      'Microsoft',
      'Okta',
    ];
    
    for (const provider of providers) {
      const providerButton = page.locator(`button:has-text("${provider}")`).first();
      await expect(providerButton).toBeVisible({ timeout: 5000 });
    }
  });
});

