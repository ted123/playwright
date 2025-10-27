# Gmail Testing Setup Guide

This guide explains how to set up and test Gmail authentication with Playwright.

## Prerequisites

1. **Gmail Account**: You need a Gmail account for testing
2. **App-Specific Password** (if 2FA is enabled): Generate an app-specific password from your Google Account settings
3. **Playwright Installed**: Follow the main README.md installation steps

## Quick Setup

### 1. Install Dependencies

```bash
npm install
npm run install:browsers
```

### 2. Create .env File

Copy the template:
```bash
cp env.template .env
```

Edit `.env` and add your Gmail credentials:
```env
GMAIL_USERNAME=your-email@gmail.com
GMAIL_PASSWORD=your-app-specific-password
```

### 3. Get App-Specific Password (if 2FA enabled)

If you have 2-Factor Authentication enabled on your Google account:

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Under "2-Step Verification", click on "App passwords"
3. Generate a new app-specific password
4. Use this password in your `.env` file for `GMAIL_PASSWORD`

⚠️ **Important**: Never use your regular Gmail password if 2FA is enabled. Use an App-Specific Password instead.

## Running Gmail Tests

### Run All Gmail Tests

```bash
# Run all Gmail tests
npx playwright test tests/gmail.spec.ts

# Run in headed mode (see browser)
npx playwright test tests/gmail.spec.ts --headed

# Run with Playwright UI
npx playwright test tests/gmail.spec.ts --ui
```

### Run Specific Gmail Tests

```bash
# Run only login test
npx playwright test tests/gmail.spec.ts -g "successfully login"

# Run only invalid credentials test
npx playwright test tests/gmail.spec.ts -g "invalid credentials"
```

## Test Files Explained

### `tests/gmail.spec.ts`
Main Gmail test suite with:
- Successful Gmail login
- Invalid credentials handling
- "Stay signed in" prompt handling
- Gmail navigation verification
- 2FA detection
- Logout functionality

### `tests/gmail-example.spec.ts`
Example tests showing how to use the Gmail authentication helpers:
```typescript
import { loginToGmail } from '../utils/auth';

test('login to Gmail', async ({ page }) => {
  await loginToGmail(page);
  // Gmail is now ready for testing
});
```

## Using Gmail Authentication Helpers

### Basic Login

```typescript
import { loginToGmail } from '../utils/auth';

test('my test', async ({ page }) => {
  await loginToGmail(page);
  // Continue with your test logic
});
```

### Login with Custom Credentials

```typescript
import { loginToGmail } from '../utils/auth';

test('login with custom credentials', async ({ page }) => {
  await loginToGmail(page, {
    username: 'custom@gmail.com',
    password: 'custom-password'
  });
});
```

### Checking Login Success

```typescript
import { loginToGmail } from '../utils/auth';

test('verify login', async ({ page }) => {
  await loginToGmail(page);
  
  // Verify URL
  await expect(page).toHaveURL(/mail\.google\.com/);
  
  // Verify UI elements
  const composeButton = page.locator('div[role="button"]:has-text("Compose")');
  await expect(composeButton).toBeVisible();
});
```

## Common Issues and Solutions

### Issue: "Couldn't find your Google Account"

**Problem**: Invalid email address or wrong password

**Solution**: 
- Check `GMAIL_USERNAME` in `.env` file
- Verify email is spelled correctly
- Ensure you're using the correct password

### Issue: "This browser or app may not be secure"

**Problem**: Google blocks sign-in from automated browsers

**Solution**:
- Enable "Less secure app access" in Google Account (not recommended)
- Use App-Specific Password instead
- Or, authenticate once manually and use authentication state files

### Issue: 2FA Required

**Problem**: Google prompts for 2-factor authentication code

**Solution**:
1. Generate App-Specific Password from Google Account
2. Use this password in `.env` file for `GMAIL_PASSWORD`
3. Re-run your tests

To generate App-Specific Password:
```
Google Account → Security → 2-Step Verification → App passwords
```

### Issue: Captcha Blocking

**Problem**: Google shows captcha during automation

**Solution**:
- Run tests in headed mode to complete captcha manually
- Use authentication state files after manual login
- Consider using a test account with relaxed security
- Use slower test execution to avoid triggering anti-bot detection

### Issue: "Stay signed in?" Prompt

**Problem**: Tests hang waiting for user interaction

**Solution**: The test framework automatically handles this by clicking "No". You can modify this behavior in `utils/auth.ts`:

```typescript
const staySignedIn = page.locator('text=/Stay signed in/i');
if (await staySignedIn.isVisible()) {
  await page.click('button:has-text("Yes")'); // Click Yes instead
}
```

## Authentication State Files

To speed up testing, you can save and reuse Gmail authentication:

```typescript
// After successful login
await page.context().storageState({ path: 'tests/.auth/gmail.json' });

// Use in other tests
test.use({ storageState: 'tests/.auth/gmail.json' });
```

## Running Headless vs Headed

```bash
# Headless (faster, no UI)
npm test

# Headed (see what's happening)
npm run test:headed

# UI mode (interactive debugging)
npm run test:ui
```

## Debugging Tips

### 1. Run in Headed Mode

See what's actually happening:
```bash
npx playwright test tests/gmail.spec.ts --headed
```

### 2. Use Playwright Inspector

Step through your test:
```bash
npx playwright test tests/gmail.spec.ts --debug
```

### 3. Take Screenshots

Add to your test:
```typescript
await page.screenshot({ path: 'debug.png' });
```

### 4. Wait for Specific Elements

```typescript
// Wait for element to be ready
await page.waitForSelector('input[type="email"]', { state: 'visible' });
```

## Best Practices

1. **Use Test Accounts**: Create dedicated Gmail accounts for testing
2. **Use App-Specific Passwords**: Never use your personal password
3. **Handle 2FA**: Always account for 2-factor authentication
4. **Use Authentication States**: Save login state to speed up tests
5. **Add Delays Where Needed**: Google may rate-limit rapid requests
6. **Monitor Account Status**: Ensure test accounts aren't suspended

## Environment Variables

Required for Gmail tests:
- `GMAIL_USERNAME` - Your Gmail email address
- `GMAIL_PASSWORD` - App-specific password if 2FA enabled

Optional:
- `BASE_URL` - Not used for Gmail tests (hardcoded to Gmail URLs)
- `CI` - Set to `true` in CI/CD pipelines

## Next Steps

1. Set up your `.env` file with Gmail credentials
2. Run a test: `npm run test:headed tests/gmail.spec.ts`
3. Customize tests to match your needs
4. Consider using authentication state files for faster testing

## Additional Resources

- [Google Account Security](https://myaccount.google.com/security)
- [App-Specific Passwords](https://support.google.com/accounts/answer/185833)
- [Playwright Documentation](https://playwright.dev/)
- [Gmail Help](https://support.google.com/mail/)

