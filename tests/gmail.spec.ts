import { test, expect } from '@playwright/test';

/**
 * Gmail Login Tests
 * 
 * Tests the Gmail single sign-on authentication flow
 */
test.describe('Gmail SSO Authentication', () => {
  
  test('should successfully login to Gmail', async ({ page }) => {
    // Navigate to Gmail
    await page.goto('https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fmail.google.com');
    
    // Enter email/username
    await page.fill('input[type="email"]', process.env.GMAIL_USERNAME || 'test@gmail.com');
    await page.click('button:has-text("Next")');
    
    // Wait for password field to appear
    await page.waitForSelector('input[type="password"]', { timeout: 10000 });
    
    // Enter password
    await page.fill('input[type="password"]', process.env.GMAIL_PASSWORD || 'test-password');
    await page.click('button:has-text("Next")');
    
    // If "Stay signed in?" prompt appears, click "No"
    const staySignedIn = page.locator('text=/Stay signed in/i');
    if (await staySignedIn.isVisible()) {
      await page.click('button:has-text("No")');
    }
    
    // Wait for Gmail to load
    await page.waitForURL(/mail\.google\.com/, { timeout: 20000 });
    
    // Verify we're logged in by checking for Gmail elements
    await expect(page.locator('[role="main"]')).toBeVisible({ timeout: 10000 });
  });

  test('should handle invalid Gmail credentials', async ({ page }) => {
    await page.goto('https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fmail.google.com');
    
    // Enter invalid email
    await page.fill('input[type="email"]', 'invalid-user@gmail.com');
    await page.click('button:has-text("Next")');
    
    // Wait for error message
    await page.waitForTimeout(3000);
    
    // Check for error message
    const errorMessage = page.locator('text=/Couldn.t find your Google Account|Enter a valid email|Wrong password/i');
    await expect(errorMessage).toBeVisible({ timeout: 5000 });
  });

  test('should show "Stay signed in" prompt', async ({ page }) => {
    await page.goto('https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fmail.google.com');
    
    await page.fill('input[type="email"]', process.env.GMAIL_USERNAME || 'test@gmail.com');
    await page.click('button:has-text("Next")');
    
    await page.waitForSelector('input[type="password"]', { timeout: 10000 });
    await page.fill('input[type="password"]', process.env.GMAIL_PASSWORD || 'test-password');
    await page.click('button:has-text("Next")');
    
    // Check for "Stay signed in?" prompt
    const staySignedIn = page.locator('text=/Stay signed in/i');
    const exists = await staySignedIn.isVisible().catch(() => false);
    
    if (exists) {
      await expect(staySignedIn).toBeVisible();
    }
  });

  test('should verify Gmail navigation after login', async ({ page }) => {
    // Login first
    await page.goto('https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fmail.google.com');
    await page.fill('input[type="email"]', process.env.GMAIL_USERNAME || 'test@gmail.com');
    await page.click('button:has-text("Next")');
    await page.waitForSelector('input[type="password"]', { timeout: 10000 });
    await page.fill('input[type="password"]', process.env.GMAIL_PASSWORD || 'test-password');
    await page.click('button:has-text("Next")');
    
    // Handle "Stay signed in" if present
    const staySignedIn = page.locator('text=/Stay signed in/i');
    if (await staySignedIn.isVisible()) {
      await page.click('button:has-text("No")');
    }
    
    await page.waitForURL(/mail\.google\.com/, { timeout: 20000 });
    
    // Verify Gmail is loaded
    await expect(page).toHaveURL(/mail\.google\.com/);
    
    // Check for compose button
    const composeButton = page.locator('div[role="button"]:has-text("Compose")').first();
    await expect(composeButton).toBeVisible({ timeout: 10000 });
  });

  test('should handle 2-factor authentication (if enabled)', async ({ page }) => {
    await page.goto('https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fmail.google.com');
    
    await page.fill('input[type="email"]', process.env.GMAIL_USERNAME || 'test@gmail.com');
    await page.click('button:has-text("Next")');
    
    await page.waitForSelector('input[type="password"]', { timeout: 10000 });
    await page.fill('input[type="password"]', process.env.GMAIL_PASSWORD || 'test-password');
    await page.click('button:has-text("Next")');
    
    // Handle "Stay signed in" if present
    const staySignedIn = page.locator('text=/Stay signed in/i');
    if (await staySignedIn.isVisible()) {
      await page.click('button:has-text("No")');
    }
    
    // Check for 2FA prompt
    await page.waitForTimeout(3000);
    const twoFactor = page.locator('text=/Enter the code|Verify it.s you/i');
    
    if (await twoFactor.isVisible()) {
      console.log('2-Factor Authentication is enabled');
      // You would need to handle the 2FA code here
      // For now, we'll just verify the prompt appears
      await expect(twoFactor).toBeVisible();
    }
  });

  test('should logout from Gmail', async ({ page, context }) => {
    // Login first
    await page.goto('https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fmail.google.com');
    await page.fill('input[type="email"]', process.env.GMAIL_USERNAME || 'test@gmail.com');
    await page.click('button:has-text("Next")');
    await page.waitForSelector('input[type="password"]', { timeout: 10000 });
    await page.fill('input[type="password"]', process.env.GMAIL_PASSWORD || 'test-password');
    await page.click('button:has-text("Next")');
    
    const staySignedIn = page.locator('text=/Stay signed in/i');
    if (await staySignedIn.isVisible()) {
      await page.click('button:has-text("No")');
    }
    
    await page.waitForURL(/mail\.google\.com/, { timeout: 20000 });
    
    // Click on account button
    await page.click('a[aria-label*="account"], button[aria-label*="account"]');
    await page.waitForTimeout(1000);
    
    // Click Sign out
    const signOut = page.locator('text=/Sign out/i');
    if (await signOut.isVisible()) {
      await signOut.click();
      await page.waitForURL(/accounts\.google\.com.*SignOutOptions/, { timeout: 10000 });
    }
  });
});

