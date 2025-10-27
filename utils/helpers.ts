import { Page } from '@playwright/test';

/**
 * General Helper Functions for Playwright Tests
 */

/**
 * Wait for a specific amount of time
 * @param ms - Milliseconds to wait
 */
export async function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Take a screenshot with timestamp
 * @param page - Playwright page object
 * @param name - Screenshot name
 */
export async function takeScreenshot(page: Page, name: string) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `screenshots/${name}-${timestamp}.png`;
  await page.screenshot({ path: filename, fullPage: true });
  return filename;
}

/**
 * Get current URL
 * @param page - Playwright page object
 */
export async function getCurrentUrl(page: Page) {
  return page.url();
}

/**
 * Check if URL contains a specific string
 * @param page - Playwright page object
 * @param path - Path to check for
 */
export async function urlContains(page: Page, path: string) {
  const url = page.url();
  return url.includes(path);
}

/**
 * Clear all cookies and localStorage
 * @param page - Playwright page object
 */
export async function clearBrowserData(page: Page) {
  await page.context().clearCookies();
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
}

/**
 * Get random email for test data
 */
export function getRandomEmail() {
  const timestamp = Date.now();
  return `test-${timestamp}@example.com`;
}

/**
 * Get random string for test data
 * @param length - Length of the string
 */
export function getRandomString(length: number = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Wait for element to be stable (not moving)
 * @param page - Playwright page object
 * @param selector - Element selector
 */
export async function waitForStable(page: Page, selector: string) {
  await page.waitForSelector(selector, { state: 'visible' });
  await page.waitForLoadState('networkidle');
}

/**
 * Fill form field with retry
 * @param page - Playwright page object
 * @param selector - Field selector
 * @param value - Value to fill
 * @param retries - Number of retries
 */
export async function fillWithRetry(
  page: Page,
  selector: string,
  value: string,
  retries: number = 3
) {
  for (let i = 0; i < retries; i++) {
    try {
      await page.fill(selector, value);
      return;
    } catch (error) {
      if (i === retries - 1) throw error;
      await wait(1000);
    }
  }
}

