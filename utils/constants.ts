import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * SSO Testing Constants
 * 
 * Central place for test constants and configuration values
 */

// Test user credentials (should be set via environment variables)
export const TEST_CREDENTIALS = {
  VALID_USER: process.env.TEST_VALID_USER || process.env.SSO_USERNAME || 'test-user@example.com',
  VALID_PASSWORD: process.env.TEST_VALID_PASSWORD || process.env.SSO_PASSWORD || 'test-password',
  INVALID_USER: process.env.TEST_INVALID_USER || 'invalid-user@example.com',
  INVALID_PASSWORD: process.env.TEST_INVALID_PASSWORD || 'wrong-password',
};

// Base URLs
export const URLS = {
  BASE: process.env.BASE_URL || 'http://localhost:3000',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  HOME: '/home',
  APP: '/app',
};

// SSO Providers
export const SSO_PROVIDERS = {
  GOOGLE: 'Google',
  MICROSOFT: 'Microsoft',
  AZURE_AD: 'Azure AD',
  OKTA: 'Okta',
  GENERIC: 'Generic SSO',
};

// Timeouts (in milliseconds)
export const TIMEOUTS = {
  SHORT: 3000,
  MEDIUM: 5000,
  LONG: 10000,
  EXTRA_LONG: 30000,
};

// Test data
export const TEST_DATA = {
  VALID_EMAIL: 'test@example.com',
  INVALID_EMAIL: 'invalid-email',
  WEAK_PASSWORD: '123',
  STRONG_PASSWORD: 'SecurePassword123!',
};

