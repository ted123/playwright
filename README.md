# Playwright SSO Testing

A comprehensive Playwright testing framework for Single Sign-On (SSO) authentication flows, with dedicated Gmail and Microsoft Azure AD/Entra ID testing.

## 📋 Features

- **Gmail Login Testing**: Dedicated Gmail authentication flows and helpers
- **Microsoft Azure AD/Entra ID Testing**: Full support for Microsoft authentication with Service Principal support
- **Multi-provider SSO Testing**: Support for Google, Microsoft/Azure AD, Okta, and generic SSO providers
- **Cross-browser Testing**: Tests run on Chromium, Firefox, and WebKit
- **Mobile Testing**: Includes mobile browser support
- **Authentication State Management**: Persistent authentication states for faster test execution
- **Page Object Model**: Organized and maintainable test structure
- **Comprehensive Reports**: HTML, JSON, and console reporting
- **Visual Debugging**: Screenshots and videos on test failures

## 🚀 Quick Start

### Prerequisites

- Node.js 16 or higher
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Install Playwright browsers
npm run install:browsers
```

### Configuration

1. **Environment Variables**: 
   - Copy the template file: `cp env.template .env` (or create `.env` manually)
   - Open the `.env` file and update with your actual values:

```env
# Gmail Credentials
GMAIL_USERNAME=your-email@gmail.com
GMAIL_PASSWORD=your-app-specific-password

# Generic SSO Credentials
SSO_USERNAME=your-sso-username@example.com
SSO_PASSWORD=your-sso-password
TEST_VALID_USER=test@example.com
TEST_VALID_PASSWORD=testpassword
```

   > **Note**: This project uses `dotenv` to automatically load environment variables from the `.env` file. The `.env` file is git-ignored to protect sensitive credentials.

2. **Update Test Selectors**: Modify the test files in `tests/` to match your application's selectors.

### Running Tests

```bash
# Run all tests
npm test

# Run in headed mode (visible browser)
npm run test:headed

# Run in UI mode (Playwright UI)
npm run test:ui

# Debug tests
npm run test:debug

# View test report
npm run test:report
```

### Project Structure

```
.
├── tests/
│   ├── gmail.spec.ts             # Gmail authentication tests
│   ├── gmail-example.spec.ts     # Gmail example usage
│   ├── sso.spec.ts               # Main SSO authentication tests
│   ├── sso-providers.spec.ts     # Tests for different SSO providers
│   ├── sso-example.spec.ts       # SSO example using page objects
│   └── auth-setup.ts             # Authentication state setup
├── utils/
│   ├── auth.ts                   # Authentication helper functions (includes Gmail)
│   ├── constants.ts              # Test constants and configuration
│   ├── helpers.ts                # General utility functions
│   └── page-objects/
│       ├── LoginPage.ts          # Login page object model
│       └── DashboardPage.ts      # Dashboard page object model
├── playwright.config.ts          # Playwright configuration
├── package.json                  # Dependencies and scripts
├── .gitignore                    # Git ignore rules
├── env.template                  # Environment variables template
├── README.md                     # This file
├── SETUP.md                      # Detailed setup guide
├── GMAIL_SETUP.md               # Gmail-specific setup guide
└── MICROSOFT_SETUP.md           # Microsoft Azure AD setup guide
```

## 🧪 Test Scenarios

### Gmail Tests (`gmail.spec.ts`, `gmail-example.spec.ts`)

- ✅ Gmail login with credentials
- ✅ Invalid Gmail credentials handling
- ✅ "Stay signed in" prompt handling
- ✅ Gmail navigation verification
- ✅ 2-factor authentication detection
- ✅ Gmail logout flow
- ✅ Using Gmail authentication helpers

### Microsoft Azure AD Tests (`microsoft.spec.ts`, `microsoft-example.spec.ts`)

- ✅ Microsoft Azure AD login with credentials
- ✅ Invalid credentials handling
- ✅ MFA (Multi-Factor Authentication) detection
- ✅ Conditional access policies handling
- ✅ Service Principal authentication (Client Credentials flow)
- ✅ Device code flow for testing
- ✅ Microsoft Graph API access

### SSO Authentication Tests (`sso.spec.ts`)

- ✅ Successful SSO login
- ✅ SSO login failure handling
- ✅ Session persistence after page reload
- ✅ Successful logout
- ✅ Expired session handling

### SSO Provider Tests (`sso-providers.spec.ts`)

- ✅ Google SSO login flow
- ✅ Microsoft/Azure AD login flow
- ✅ Okta SSO login flow
- ✅ SSO provider selection display

## 📝 Customization

### Adding a New SSO Provider

1. Add a new helper function in `utils/auth.ts`:

```typescript
export async function loginWithCustomProvider(page: Page, credentials: LoginCredentials) {
  // Implementation
}
```

2. Add test case in `tests/sso-providers.spec.ts`:

```typescript
test('Custom SSO login flow', async ({ page }) => {
  await page.goto('/login');
  // Test implementation
});
```

### Updating Selectors

If your application uses different selectors, update them in:

- `tests/sso.spec.ts` - Main test selectors
- `utils/auth.ts` - Authentication helper selectors
- `utils/page-objects/` - Page object selectors

## ⚙️ Configuration

### Playwright Config

Edit `playwright.config.ts` to customize:

- Browser configurations
- Timeouts
- Retry logic
- Screenshot/video settings
- Web server setup

### Environment Variables

The project uses `dotenv` to manage environment variables. Available variables:

- `BASE_URL` - Base URL of your application (default: `http://localhost:3000`)
- `SSO_USERNAME` - SSO username for authentication
- `SSO_PASSWORD` - SSO password for authentication
- `TEST_VALID_USER` - Valid test user email
- `TEST_VALID_PASSWORD` - Valid test user password
- `TEST_INVALID_USER` - Invalid test user (optional)
- `TEST_INVALID_PASSWORD` - Invalid test password (optional)
- `CI` - Set to `true` in CI/CD environments for different retry logic

All environment variables are loaded automatically when tests run via `playwright.config.ts`.

### Test Data

Update `utils/constants.ts` for additional constants:

- Test credentials
- Base URLs
- Timeout values
- Test data constants

Environment variables in `constants.ts` have fallback defaults for easier development.

## 🎯 Best Practices

1. **Use Environment Variables**: Never hardcode credentials - use the `.env` file with `dotenv`
2. **Keep Selectors Organized**: Use Page Object Model for maintainability
3. **Add Meaningful Assertions**: Verify both successful and failure scenarios
4. **Use Authentication States**: Save and reuse authentication to speed up tests
5. **Handle Async Operations**: Always wait for elements to be visible/enabled
6. **Keep `.env` in `.gitignore`**: Never commit sensitive credentials to version control

## 🔧 Troubleshooting

### Tests are timing out

- Increase timeout in `playwright.config.ts`
- Check if base URL is correct
- Verify selectors match your application

### Gmail login not working

- Verify `GMAIL_USERNAME` and `GMAIL_PASSWORD` in `.env` file
- If 2FA is enabled, you may need to use App-Specific Password
- Check for Google security prompts (captcha, suspicious activity)
- Verify account is not locked or suspended
- Run with headed mode to see actual errors: `npm run test:headed`

### SSO login not working

- Verify credentials in `.env` file
- Check SSO provider URLs and selectors
- Ensure network requests are not being blocked

### Selectors not found

- Use Playwright Inspector to debug: `npm run test:debug`
- Run tests in headed mode to see what's happening
- Check selector accuracy in browser dev tools

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Page Object Model](https://playwright.dev/docs/test-pom)

## 📄 License

MIT

