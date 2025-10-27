import { test, expect } from '@playwright/test';
import { loginToGmail } from '../utils/auth';

/**
 * Gmail Login Examples
 * 
 * Examples of using Gmail authentication helpers
 */
test.describe('Gmail Authentication Examples', () => {
  
  test('should login to Gmail using helper function', async ({ page }) => {
    await loginToGmail(page);
    
    // Verify we're on Gmail
    await expect(page).toHaveURL(/mail\.google\.com/);
    
    // Verify Gmail UI elements
    const composeButton = page.locator('div[role="button"]:has-text("Compose")').first();
    await expect(composeButton).toBeVisible({ timeout: 10000 });
  });

  test('should login to Gmail with custom credentials', async ({ page }) => {
    const credentials = {
      username: process.env.GMAIL_USERNAME || 'test@gmail.com',
      password: process.env.GMAIL_PASSWORD || 'test-password',
    };
    
    await loginToGmail(page, credentials);
    
    // Verify logged in
    await expect(page).toHaveURL(/mail\.google\.com/);
  });

  test('should verify Gmail is accessible after login', async ({ page }) => {
    await loginToGmail(page);
    
    // Check for primary inbox elements
    await expect(page.locator('[role="main"]')).toBeVisible({ timeout: 10000 });
    
    // Verify compose button is present
    const composeButton = page.locator('div[role="button"]:has-text("Compose")').first();
    await expect(composeButton).toBeVisible();
  });

  test('should handle Gmail with 2FA', async ({ page }) => {
    // Note: This test requires 2FA to be enabled on the account
    await page.goto('https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fmail.google.com');
    
    if (!process.env.GMAIL_USERNAME || !process.env.GMAIL_PASSWORD) {
      test.skip();
    }
    
    await page.fill('input[type="email"]', process.env.GMAIL_USERNAME);
    await page.click('button:has-text("Next")');
    
    await page.waitForSelector('input[type="password"]', { timeout: 10000 });
    await page.fill('input[type="password"]', process.env.GMAIL_PASSWORD);
    await page.click('button:has-text("Next")');
    
    const staySignedIn = page.locator('text=/Stay signed in/i');
    if (await staySignedIn.isVisible()) {
      await page.click('button:has-text("No")');
    }
    
    // Wait and check for 2FA prompt
    await page.waitForTimeout(5000);
    
    // Check if 2FA is required
    const twoFactor = page.locator('text=/Enter the code|Verify it's you/i');
    if (await twoFactor.isVisible()) {
      console.log('2FA detected - manual intervention required');
      // In a real scenario, you would need to handle the 2FA code
      // This could involve reading from an authenticator app or SMS
    }
  });
});

