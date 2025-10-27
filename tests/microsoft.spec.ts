import { test, expect } from '@playwright/test';

/**
 * Microsoft Azure AD / Entra ID Authentication Tests
 * 
 * For testing Microsoft authentication, you need:
 * 1. An Azure AD App Registration
 * 2. Configured redirect URIs
 * 3. Client ID and Tenant ID
 * 4. Test user credentials or service principal
 */
test.describe('Microsoft Azure AD Authentication', () => {
  
  test('should login to Microsoft Azure AD', async ({ page }) => {
    // Navigate to Microsoft login
    const tenantId = process.env.AZURE_TENANT_ID || 'common';
    const clientId = process.env.AZURE_CLIENT_ID || '';
    const redirectUri = process.env.AZURE_REDIRECT_URI || 'http://localhost:3000';
    const scope = 'openid profile email';
    
    const authUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize?client_id=${clientId}&response_type=code&redirect_uri=${redirectUri}&response_mode=query&scope=${scope}`;
    
    await page.goto(authUrl);
    
    // Enter email/username
    await page.fill('input[type="email"]', process.env.MICROSOFT_USERNAME || 'test@microsoft.com');
    await page.click('input[type="submit"], button[type="submit"]');
    
    // Wait for password field or redirect
    await page.waitForTimeout(2000);
    
    // Check if password is required
    const passwordField = page.locator('input[name="passwd"], input[type="password"]');
    if (await passwordField.isVisible({ timeout: 3000 }).catch(() => false)) {
      await page.fill('input[name="passwd"], input[type="password"]', process.env.MICROSOFT_PASSWORD || 'test-password');
      await page.click('input[type="submit"], button[type="submit"]');
    }
    
    // Handle "Stay signed in?" prompt if it appears
    const staySignedIn = page.locator('text=/Stay signed in|Keep me signed in/i');
    if (await staySignedIn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await page.click('input[value="No"], button:has-text("No")');
    }
    
    // Wait for consent screen or redirect
    await page.waitForTimeout(3000);
    
    // Handle consent if required
    const consentButton = page.locator('button:has-text("Accept"), button[type="submit"]');
    if (await consentButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await consentButton.click();
    }
    
    // Wait for redirect to complete
    await page.waitForURL(new RegExp(redirectUri), { timeout: 15000 });
    
    console.log('Microsoft Azure AD login successful');
  });

  test('should handle invalid Microsoft credentials', async ({ page }) => {
    const tenantId = process.env.AZURE_TENANT_ID || 'common';
    const clientId = process.env.AZURE_CLIENT_ID || '';
    
    if (!clientId) {
      test.skip();
    }
    
    const authUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize?client_id=${clientId}&response_type=code&redirect_uri=http://localhost:3000&response_mode=query&scope=openid profile email`;
    
    await page.goto(authUrl);
    
    // Enter invalid email
    await page.fill('input[type="email"]', 'invalid-user@example.com');
    await page.click('input[type="submit"], button[type="submit"]');
    
    // Wait for error message
    await page.waitForTimeout(3000);
    
    // Check for error message
    const errorMessage = page.locator('text=/Invalid username or password|This username may be incorrect|AADSTS50034/i');
    await expect(errorMessage).toBeVisible({ timeout: 5000 });
  });

  test('should handle MFA (Multi-Factor Authentication)', async ({ page }) => {
    if (!process.env.MICROSOFT_USERNAME || !process.env.MICROSOFT_PASSWORD) {
      test.skip();
    }
    
    const tenantId = process.env.AZURE_TENANT_ID || 'common';
    const clientId = process.env.AZURE_CLIENT_ID || '';
    
    if (!clientId) {
      test.skip();
    }
    
    const authUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize?client_id=${clientId}&response_type=code&redirect_uri=http://localhost:3000&response_mode=query&scope=openid profile email`;
    
    await page.goto(authUrl);
    
    // Enter credentials
    await page.fill('input[type="email"]', process.env.MICROSOFT_USERNAME || '');
    await page.click('input[type="submit"]');
    
    await page.waitForSelector('input[name="passwd"], input[type="password"]', { timeout: 5000 });
    await page.fill('input[name="passwd"], input[type="password"]', process.env.MICROSOFT_PASSWORD || '');
    await page.click('input[type="submit"]');
    
    // Check for MFA prompt
    await page.waitForTimeout(3000);
    const mfaPrompt = page.locator('text=/Approve a sign-in request|Enter the code|Verify your identity/i');
    
    if (await mfaPrompt.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log('MFA is required for this account');
      // You would need to handle MFA here
      // This could involve:
      // 1. Using Microsoft Authenticator app push notification
      // 2. Entering a code from SMS/email
      // 3. Using alternative authentication methods
    }
  });

  test('should handle conditional access policies', async ({ page }) => {
    if (!process.env.MICROSOFT_USERNAME || !process.env.MICROSOFT_PASSWORD) {
      test.skip();
    }
    
    const tenantId = process.env.AZURE_TENANT_ID || 'common';
    const clientId = process.env.AZURE_CLIENT_ID || '';
    
    if (!clientId) {
      test.skip();
    }
    
    const authUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize?client_id=${clientId}&response_type=code&redirect_uri=http://localhost:3000&response_mode=query&scope=openid profile email`;
    
    await page.goto(authUrl);
    
    await page.fill('input[type="email"]', process.env.MICROSOFT_USERNAME || '');
    await page.click('input[type="submit"]');
    
    await page.waitForSelector('input[name="passwd"], input[type="password"]', { timeout: 5000 });
    await page.fill('input[name="passwd"], input[type="password"]', process.env.MICROSOFT_PASSWORD || '');
    await page.click('input[type="submit"]');
    
    // Check for conditional access or additional verification
    await page.waitForTimeout(3000);
    
    // Look for device registration, location verification, etc.
    const conditionalAccess = page.locator('text=/Device registration|Verify your identity|Location verification/i');
    if (await conditionalAccess.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log('Conditional access policy detected');
    }
  });
});

