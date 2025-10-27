# Microsoft Azure AD / Entra ID Setup for Automation Testing

This guide explains how to configure Microsoft Azure AD (Entra ID) to allow your Playwright automation tests.

## Overview

When automating Microsoft authentication, you have several options:

1. **Device Code Flow** - User-friendly, prompts user to authorize
2. **Client Credentials Flow** - Service principal (best for automation)
3. **Resource Owner Password Credentials** - Direct username/password (deprecated)
4. **Interactive Browser Flow** - Standard OAuth flow with challenges

For automation testing, we recommend using **Service Principals** (App Registrations) with Client Credentials flow.

## Setup Options

### Option 1: Service Principal (Recommended for Automation)

Best for headless automation without user interaction.

#### Step 1: Create App Registration

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** (Entra ID)
3. Click **App registrations** → **New registration**
4. Enter:
   - **Name**: Playwright Test Automation
   - **Supported account types**: Accounts in this organizational directory only
   - **Redirect URI**: Leave blank (not needed for client credentials)

5. Click **Register**

#### Step 2: Create Client Secret

1. In your app registration, go to **Certificates & secrets**
2. Click **New client secret**
3. Enter description: "Playwright Automation"
4. Set expiration (recommend 24 months for automation)
5. Click **Add**
6. Copy the secret value immediately (you won't see it again)

#### Step 3: Grant API Permissions

1. Go to **API permissions**
2. Click **Add a permission**
3. Select **Microsoft Graph**
4. Select **Application permissions** (not Delegated)
5. Add permissions you need:
   - `User.Read.All` - Read user profiles
   - `Directory.Read.All` - Read directory data
   - Or any other permissions your app needs

6. Click **Add permissions**
7. Click **Grant admin consent** (Important!)

#### Step 4: Configure Your Tests

Update your `.env` file:

```env
AZURE_TENANT_ID=your-tenant-id-from-overview
AZURE_CLIENT_ID=your-application-client-id-from-overview
AZURE_CLIENT_SECRET=the-secret-value-you-copied
```

#### Step 5: Test with Client Credentials Flow

```typescript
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
```

### Option 2: Allow Test Accounts

If you need to test with real user accounts:

#### Step 1: Create Test Accounts

1. In Azure AD, go to **Users** → **New user**
2. Create test users with names like:
   - `automation-test-user@yourdomain.com`
   - `playwright-test@yourdomain.com`

#### Step 2: Configure Conditional Access

1. Go to **Identity Protection** → **Conditional access**
2. Create policy to **exclude** your test accounts from MFA
3. Or create a policy to allow bypass for specific IPs/locations

#### Step 3: Disable MFA for Test Accounts

```powershell
# Connect to Azure AD
Connect-AzureAD

# Disable MFA for a user
$user = Get-AzureADUser -ObjectId "test-user@yourdomain.com"
Get-MsolUser -UserPrincipalName $user.UserPrincipalName | 
  Set-MsolUser -StrongPasswordRequired $false
```

### Option 3: Device Code Flow

Better for manual/semi-automated testing:

```env
AZURE_TENANT_ID=common
AZURE_CLIENT_ID=your-client-id
```

Your tests will output a code that you paste into a browser.

### Option 4: Authenticator App Push (Workaround)

For MFA-enabled accounts:

1. Use Microsoft Authenticator app
2. Create app registration with push notification support
3. Test in headed mode to approve push notifications manually

## Configuration in Tests

Update `.env` file:

```env
# Azure AD Configuration
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
AZURE_REDIRECT_URI=http://localhost:3000

# Test User Credentials (if using password flow)
MICROSOFT_USERNAME=test@yourdomain.com
MICROSOFT_PASSWORD=password
```

## Common Issues and Solutions

### Issue: "AADSTS50020: User account not found"

**Problem**: Invalid username or tenant ID

**Solution**: 
- Verify `MICROSOFT_USERNAME` is correct
- Check `AZURE_TENANT_ID` is correct

### Issue: "AADSTS50034: Invalid username or password"

**Problem**: Wrong password

**Solution**:
- Verify password in `.env`
- Check if account is locked
- Verify account exists in Azure AD

### Issue: "AADSTS50011: The reply URL specified in the request does not match"

**Problem**: Redirect URI mismatch

**Solution**:
- Ensure `AZURE_REDIRECT_URI` in `.env` matches app registration
- Check Azure Portal → App registration → Authentication → Redirect URIs

### Issue: MFA Required

**Problem**: Account has MFA enabled

**Solutions**:
1. Disable MFA for test accounts (as shown above)
2. Use App-Specific Passwords
3. Use Authenticator app in headed mode
4. Use Service Principal instead

### Issue: "Insufficient privileges"

**Problem**: API permissions not granted

**Solution**:
- Go to Azure Portal → App registrations → Your app → API permissions
- Click **Grant admin consent**
- Verify permissions are listed as "Granted for [your tenant]"

### Issue: Conditional Access Blocking

**Problem**: Conditional access policies blocking sign-in

**Solution**:
1. Add test accounts to exclusion group
2. Or add test location/IP to allowed locations
3. Or create separate test tenant

## Best Practices for Automation

### 1. Use Separate Test Tenant

Create a dedicated Azure AD tenant for testing.

### 2. Use Service Principals

Avoid password flows - use client credentials flow.

### 3. Store Secrets Securely

Never commit `.env` file. Use:
- Azure Key Vault
- Environment variables in CI/CD
- Secret management tools

### 4. Use Test Accounts

Create dedicated test accounts, not production accounts.

### 5. Disable MFA for Test Accounts

Or use authentication apps that can be automated.

### 6. Handle Errors Gracefully

```typescript
try {
  await loginToMicrosoft(page);
} catch (error) {
  if (error.message.includes('AADSTS50034')) {
    console.log('Invalid credentials');
  } else if (error.message.includes('AADSTS50076')) {
    console.log('MFA required');
  }
}
```

## Testing Service Principal Access

Test your setup:

```bash
npm test tests/microsoft-example.spec.ts
```

## Getting Tenant ID and Client ID

From Azure Portal → App registrations → Your app:

- **Application (client) ID** = `AZURE_CLIENT_ID`
- **Directory (tenant) ID** = `AZURE_TENANT_ID`

## Additional Resources

- [Azure AD App Registration](https://learn.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)
- [Service Principal Authentication](https://learn.microsoft.com/en-us/azure/active-directory/develop/v2-oauth2-client-creds-grant-flow)
- [Conditional Access](https://learn.microsoft.com/en-us/azure/active-directory/conditional-access/)
- [Device Code Flow](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code)

## Summary

For automation testing with Microsoft:

✅ **Recommended**: Use Service Principal with Client Credentials flow  
✅ **Alternative**: Create test accounts and disable MFA  
✅ **Avoid**: Using production accounts with MFA enabled  
✅ **Best**: Set up dedicated test tenant

