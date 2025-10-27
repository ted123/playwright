import { Page, expect } from '@playwright/test';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * SSO Authentication Helper Functions
 * 
 * Provides reusable authentication functions for SSO testing
 */

export interface LoginCredentials {
  username: string;
  password: string;
}

/**
 * Default credentials (should be overridden by environment variables)
 */
const DEFAULT_CREDENTIALS: LoginCredentials = {
  username: process.env.SSO_USERNAME || process.env.TEST_VALID_USER || 'test-user@example.com',
  password: process.env.SSO_PASSWORD || process.env.TEST_VALID_PASSWORD || 'test-password',
};

/**
 * Login via SSO with default credentials
 * @param page - Playwright page object
 */
export async function login(page: Page, credentials?: LoginCredentials) {
  const creds = credentials || DEFAULT_CREDENTIALS;
  
  console.log(`Attempting SSO login for user: ${creds.username}`);
  
  // Navigate to login page if not already there
  const currentUrl = page.url();
  if (!currentUrl.includes('/login')) {
    await page.goto('/login');
  }
  
  // Click SSO login button
  const ssoButton = page.locator(
    'button:has-text("Login with SSO"), button:has-text("Sign in with SSO"), [data-testid="sso-login"]'
  ).first();
  
  await expect(ssoButton).toBeVisible({ timeout: 10000 });
  await ssoButton.click();
  
  // Wait for SSO provider page
  await page.waitForURL(/auth|login|sso|google|microsoft|okta/i, { timeout: 15000 });
  
  // Fill credentials
  const usernameInput = page.locator('input[name="username"], input[type="email"]').first();
  const passwordInput = page.locator('input[name="password"], input[type="password"]').first();
  
  await usernameInput.fill(creds.username);
  await passwordInput.fill(creds.password);
  
  // Submit
  const submitButton = page.locator('button[type="submit"], input[type="submit"]').first();
  await submitButton.click();
  
  // Wait for redirect back to application
  await page.waitForURL(/\/(dashboard|home|app)/, { timeout: 15000 });
  
  console.log('SSO login successful');
}

/**
 * Login to Gmail
 * @param page - Playwright page object
 * @param credentials - Gmail credentials
 */
export async function loginToGmail(page: Page, credentials?: LoginCredentials) {
  const creds = credentials || {
    username: process.env.GMAIL_USERNAME || DEFAULT_CREDENTIALS.username,
    password: process.env.GMAIL_PASSWORD || DEFAULT_CREDENTIALS.password,
  };
  
  console.log(`Attempting Gmail login for user: ${creds.username}`);
  
  // Navigate to Gmail login
  await page.goto('https://accounts.google.com/signin/v2/identifier?continue=https%3A%2F%2Fmail.google.com');
  
  // Enter email
  await page.fill('input[type="email"]', creds.username);
  await page.click('button:has-text("Next")');
  
  // Wait for password field
  await page.waitForSelector('input[type="password"]', { timeout: 10000 });
  
  // Enter password
  await page.fill('input[type="password"]', creds.password);
  await page.click('button:has-text("Next")');
  
  // Handle "Stay signed in?" prompt if it appears
  const staySignedIn = page.locator('text=/Stay signed in/i');
  if (await staySignedIn.isVisible()) {
    await page.click('button:has-text("No")');
  }
  
  // Wait for Gmail to load
  await page.waitForURL(/mail\.google\.com/, { timeout: 20000 });
  
  console.log('Gmail login successful');
}

/**
 * Login with a specific SSO provider
 * @param page - Playwright page object
 * @param provider - SSO provider name (e.g., 'Google', 'Microsoft', 'Okta')
 */
export async function loginWithProvider(page: Page, provider: string, credentials?: LoginCredentials) {
  const creds = credentials || DEFAULT_CREDENTIALS;
  
  console.log(`Attempting login with ${provider} for user: ${creds.username}`);
  
  await page.goto('/login');
  
  // Click provider button
  const providerButton = page.locator(
    `button:has-text("${provider}"), button:has-text("Sign in with ${provider}"), [data-provider="${provider.toLowerCase()}"]`
  ).first();
  
  await expect(providerButton).toBeVisible({ timeout: 10000 });
  await providerButton.click();
  
  // Wait for provider auth page
  await page.waitForURL(/(google|microsoft|okta)\.com/i, { timeout: 15000 });
  
  // Provider-specific login flows
  if (provider.toLowerCase() === 'google') {
    await page.fill('input[type="email"]', creds.username);
    await page.locator('button:has-text("Next")').first().click();
    await page.fill('input[type="password"]', creds.password);
    await page.locator('button:has-text("Next")').first().click();
    
    // Handle "Stay signed in?" prompt
    const staySignedIn = page.locator('text=/Stay signed in/i');
    if (await staySignedIn.isVisible()) {
      await page.click('button:has-text("No")');
    }
  } else if (provider.toLowerCase() === 'microsoft' || provider.toLowerCase().includes('azure')) {
    await page.fill('input[type="email"]', creds.username);
    await page.locator('input[type="submit"]').first().click();
    await page.fill('input[type="password"]', creds.password);
    await page.locator('input[type="submit"]').first().click();
    
    // Handle "Stay signed in?" prompt
    const staySignedIn = page.locator('input[value="No"]');
    if (await staySignedIn.isVisible()) {
      await staySignedIn.click();
    }
  } else if (provider.toLowerCase() === 'okta') {
    await page.fill('input[name="username"]', creds.username);
    await page.fill('input[name="password"]', creds.password);
    await page.locator('input[type="submit"]').first().click();
  }
  
  // Wait for redirect back
  await page.waitForURL(/\/(dashboard|home|app)/, { timeout: 15000 });
  
  console.log(`${provider} login successful`);
}

/**
 * Login to Microsoft Azure AD / Entra ID
 * @param page - Playwright page object
 * @param credentials - Microsoft credentials
 */
export async function loginToMicrosoft(page: Page, credentials?: LoginCredentials) {
  const creds = credentials || {
    username: process.env.MICROSOFT_USERNAME || DEFAULT_CREDENTIALS.username,
    password: process.env.MICROSOFT_PASSWORD || DEFAULT_CREDENTIALS.password,
  };
  
  const tenantId = process.env.AZURE_TENANT_ID || 'common';
  const clientId = process.env.AZURE_CLIENT_ID || '';
  const redirectUri = process.env.AZURE_REDIRECT_URI || 'http://localhost:3000';
  const scope = 'openid profile email';
  
  console.log(`Attempting Microsoft login for user: ${creds.username}`);
  
  const authUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&response_mode=query&scope=${encodeURIComponent(scope)}`;
  
  await page.goto(authUrl);
  
  // Enter email/username
  await page.fill('input[type="email"]', creds.username);
  await page.click('input[type="submit"], button[type="submit"]');
  
  // Wait for password field or continue
  await page.waitForTimeout(2000);
  
  // Check if password is required
  const passwordField = page.locator('input[name="passwd"], input[type="password"]');
  if (await passwordField.isVisible({ timeout: 3000 }).catch(() => false)) {
    await page.fill('input[name="passwd"], input[type="password"]', creds.password);
    await page.click('input[type="submit"], button[type="submit"]');
  }
  
  // Handle "Stay signed in?" prompt
  const staySignedIn = page.locator('text=/Stay signed in|Keep me signed in/i');
  if (await staySignedIn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await page.click('input[value="No"], button:has-text("No")');
  }
  
  // Wait for consent or redirect
  await page.waitForTimeout(3000);
  
  // Handle consent screen if required
  const consentButton = page.locator('button:has-text("Accept"), button[type="submit"]').first();
  if (await consentButton.isVisible({ timeout: 5000 }).catch(() => false)) {
    await consentButton.click();
  }
  
  // Wait for redirect
  await page.waitForURL(new RegExp(redirectUri), { timeout: 15000 });
  
  console.log('Microsoft Azure AD login successful');
}

/**
 * Get Microsoft access token using client credentials flow (Service Principal)
 * @param page - Playwright page object
 * @returns Access token
 */
export async function getMicrosoftAccessToken(page: Page): Promise<string> {
  const tenantId = process.env.AZURE_TENANT_ID || '';
  const clientId = process.env.AZURE_CLIENT_ID || '';
  const clientSecret = process.env.AZURE_CLIENT_SECRET || '';
  
  if (!tenantId || !clientId || !clientSecret) {
    throw new Error('Azure credentials (AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET) not configured');
  }
  
  console.log('Getting Microsoft access token using client credentials...');
  
  const response = await page.request.post(
    `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
    {
      form: {
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'https://graph.microsoft.com/.default'
      }
    }
  );
  
  const tokenData = await response.json();
  
  if (!response.ok()) {
    throw new Error(`Failed to get access token: ${JSON.stringify(tokenData)}`);
  }
  
  console.log('Access token obtained successfully');
  return tokenData.access_token;
}

/**
 * Logout from the application
 * @param page - Playwright page object
 */
export async function logout(page: Page) {
  console.log('Logging out');
  
  const logoutButton = page.locator(
    'button:has-text("Logout"), button:has-text("Sign out"), [data-testid="logout"]'
  ).first();
  
  await expect(logoutButton).toBeVisible({ timeout: 5000 });
  await logoutButton.click();
  
  // Wait for redirect to login
  await page.waitForURL(/\/login/, { timeout: 10000 });
  
  console.log('Logout successful');
}

/**
 * Verify user is authenticated
 * @param page - Playwright page object
 */
export async function verifyAuthenticated(page: Page) {
  const userMenu = page.locator('[data-testid="user-menu"], .user-menu').first();
  await expect(userMenu).toBeVisible({ timeout: 5000 });
}

/**
 * Verify user is logged out
 * @param page - Playwright page object
 */
export async function verifyLoggedOut(page: Page) {
  const loginButton = page.locator('button:has-text("Login"), button:has-text("Sign in")').first();
  await expect(loginButton).toBeVisible({ timeout: 5000 });
}

