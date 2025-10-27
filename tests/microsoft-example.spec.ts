import { test, expect } from '@playwright/test';

/**
 * Microsoft Azure AD Authentication Examples
 * 
 * Demonstrates how to test Microsoft authentication flows
 */
test.describe('Microsoft Authentication Examples', () => {
  
  test('should perform device code flow (good for automation)', async ({ page, context }) => {
    // Device code flow is recommended for automation testing
    // See: https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code
    
    const tenantId = process.env.AZURE_TENANT_ID || 'common';
    const clientId = process.env.AZURE_CLIENT_ID || '';
    
    if (!clientId) {
      test.skip('AZURE_CLIENT_ID not configured');
    }
    
    // Step 1: Request device code
    const deviceCodeResponse = await context.request.post(
      `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/devicecode`,
      {
        data: {
          client_id: clientId,
          scope: 'openid profile email'
        }
      }
    );
    
    const deviceCode = await deviceCodeResponse.json();
    console.log('Device Code:', deviceCode);
    console.log('User Code:', deviceCode.user_code);
    console.log('Verification URL:', deviceCode.verification_uri);
    
    // In a real scenario, you would:
    // 1. Display the user_code and verification_uri
    // 2. Ask the user to visit the URL and enter the code
    // 3. Poll for the access token
    
    // For automation, you might want to automate the approval process
    // or use a service principal instead
  });

  test('should use client credentials flow (service principal)', async ({ page }) => {
    // Client credentials flow is best for automation without user interaction
    // Requires: client_id, client_secret, tenant_id
    
    const tenantId = process.env.AZURE_TENANT_ID || '';
    const clientId = process.env.AZURE_CLIENT_ID || '';
    const clientSecret = process.env.AZURE_CLIENT_SECRET || '';
    
    if (!tenantId || !clientId || !clientSecret) {
      test.skip('Azure credentials not configured');
    }
    
    const tokenResponse = await page.request.post(
      `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
      {
        form: {
          client_id: clientId,
          client_secret: clientSecret,
          scope: 'https://graph.microsoft.com/.default'
        }
      }
    );
    
    const token = await tokenResponse.json();
    
    if (tokenResponse.ok()) {
      console.log('Access Token obtained successfully');
      expect(token.access_token).toBeTruthy();
    } else {
      console.error('Failed to get token:', await token);
    }
  });

  test('should verify Microsoft Graph API access', async ({ page }) => {
    const tenantId = process.env.AZURE_TENANT_ID || '';
    const clientId = process.env.AZURE_CLIENT_ID || '';
    const clientSecret = process.env.AZURE_CLIENT_SECRET || '';
    
    if (!tenantId || !clientId || !clientSecret) {
      test.skip('Azure credentials not configured');
    }
    
    // Get access token
    const tokenResponse = await page.request.post(
      `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
      {
        form: {
          client_id: clientId,
          client_secret: clientSecret,
          scope: 'https://graph.microsoft.com/.default'
        }
      }
    );
    
    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;
    
    // Use token to call Microsoft Graph API
    const graphResponse = await page.request.get('https://graph.microsoft.com/v1.0/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    
    expect(graphResponse.ok()).toBeTruthy();
  });
});

