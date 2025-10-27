import { test as setup, expect } from '@playwright/test';
import { login } from '../utils/auth';

/**
 * Global setup to authenticate user before running tests
 * This creates authenticated browser contexts that can be reused
 */
setup('authenticate', async ({ page }) => {
  // Navigate to login page
  await page.goto('/login');
  
  // Perform SSO login
  await login(page);
  
  // Wait for authentication to complete
  await page.waitForURL(/\/(dashboard|home|app)/, { timeout: 10000 });
  
  // Verify authentication was successful
  const userMenu = page.locator('[data-testid="user-menu"], .user-menu').first();
  await expect(userMenu).toBeVisible();
  
  // Save authentication state
  await page.context().storageState({ path: 'tests/.auth/authenticated.json' });
  
  console.log('Authentication state saved successfully');
});

