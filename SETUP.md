# Setup Guide - Playwright SSO Testing

This guide will help you set up the Playwright SSO testing framework with environment variables.

## Prerequisites

- Node.js 16 or higher
- npm or yarn

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

This will install:
- @playwright/test
- dotenv (for environment variable management)
- @types/node

### 2. Install Playwright Browsers

```bash
npm run install:browsers
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

**Option 1: Copy from template**
```bash
cp env.template .env
```

**Option 2: Create manually**
Create a new file named `.env` with the following content:

```env
# Base URL for the application under test
BASE_URL=http://localhost:3000

# SSO Authentication Credentials
SSO_USERNAME=your-username@example.com
SSO_PASSWORD=your-password

# Test User Credentials
TEST_VALID_USER=test@example.com
TEST_VALID_PASSWORD=test-password

# Optional: CI/CD Configuration
CI=false
```

### 4. Update Your Credentials

Edit the `.env` file and replace placeholder values with your actual credentials:

```env
BASE_URL=https://your-app.com
SSO_USERNAME=real-user@company.com
SSO_PASSWORD=real-password-here
```

**⚠️ Important**: The `.env` file is already in `.gitignore`, so your credentials will never be committed to version control.

### 5. How dotenv Works

The project uses `dotenv` to automatically load environment variables:

- **In `playwright.config.ts`**: Loads `.env` when Playwright config is read
- **In `utils/constants.ts`**: Accesses `process.env` variables with dotenv
- **In `utils/auth.ts`**: Uses environment variables for authentication

The variables are available everywhere via `process.env.VARIABLE_NAME`.

### 6. Update Test Selectors

Update the selectors in test files to match your application:

1. **`tests/sso.spec.ts`** - Main SSO authentication test selectors
2. **`utils/auth.ts`** - Authentication helper selectors
3. **`utils/page-objects/LoginPage.ts`** - Login page selectors
4. **`utils/page-objects/DashboardPage.ts`** - Dashboard page selectors

### 7. Run Your First Test

```bash
# Run all tests
npm test

# Run in headed mode (visible browser)
npm run test:headed

# Run in UI mode (Playwright UI)
npm run test:ui
```

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `BASE_URL` | Base URL of your application | `http://localhost:3000` |
| `SSO_USERNAME` | SSO username for tests | `user@company.com` |
| `SSO_PASSWORD` | SSO password for tests | `SecurePassword123!` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `TEST_VALID_USER` | Alternative test user | Uses `SSO_USERNAME` |
| `TEST_VALID_PASSWORD` | Alternative test password | Uses `SSO_PASSWORD` |
| `TEST_INVALID_USER` | Invalid test user | `invalid-user@example.com` |
| `TEST_INVALID_PASSWORD` | Invalid test password | `wrong-password` |
| `CI` | CI/CD environment flag | `false` |

## Using Environment Variables in Tests

### Example 1: Direct Usage

```typescript
const username = process.env.SSO_USERNAME;
const password = process.env.SSO_PASSWORD;
```

### Example 2: Using Constants File

```typescript
import { TEST_CREDENTIALS, URLS } from './utils/constants';

const username = TEST_CREDENTIALS.VALID_USER;
const baseUrl = URLS.BASE;
```

### Example 3: In Test Functions

```typescript
test('login test', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  
  // Credentials from .env are automatically used
  await loginPage.loginWithCredentials(
    process.env.SSO_USERNAME,
    process.env.SSO_PASSWORD
  );
});
```

## Troubleshooting

### "Environment variable not found"

**Problem**: Variable is undefined

**Solution**: 
- Check that `.env` file exists in the root directory
- Verify variable names match exactly (case-sensitive)
- Ensure no extra spaces in `.env` file
- Restart your terminal/IDE after creating `.env`

### "Cannot find module 'dotenv'"

**Problem**: dotenv not installed

**Solution**:
```bash
npm install
```

### "Credentials not working"

**Problem**: Tests fail with authentication errors

**Solution**:
- Verify credentials in `.env` are correct
- Check if SSO provider URLs are correct
- Update selectors to match your application
- Run tests in headed mode to see what's happening: `npm run test:headed`

### "BASE_URL not working"

**Problem**: Can't connect to application

**Solution**:
- Verify application is running
- Check `BASE_URL` in `.env` is correct
- Try accessing the URL manually in a browser
- Check for CORS or network issues

## Next Steps

1. Run tests: `npm test`
2. Customize selectors to match your application
3. Add more test cases as needed
4. Configure CI/CD with environment variables in your pipeline

## Additional Resources

- [dotenv Documentation](https://www.npmjs.com/package/dotenv)
- [Playwright Documentation](https://playwright.dev/)
- [Environment Variables Best Practices](https://12factor.net/config)

