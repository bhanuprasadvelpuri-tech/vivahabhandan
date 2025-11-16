/**
 * Cashfree Payment Gateway Configuration (TEST MODE)
 * 
 * IMPORTANT: Replace these with your actual TEST credentials from Cashfree Dashboard
 * Get your credentials from: https://sandbox.cashfree.com/
 * 
 * For production, create a separate config file and never commit credentials to git
 */

export const CASHFREE_CONFIG = {
  // TEST MODE Credentials
  APP_ID: 'YOUR_TEST_APP_ID_HERE',
  SECRET_KEY: 'YOUR_TEST_SECRET_KEY_HERE',
  
  // Base URLs
  BASE_URL: 'https://sandbox.cashfree.com/pg',
  ORDER_URL: 'https://sandbox.cashfree.com/pg/orders',
  PAYMENT_SESSION_URL: 'https://sandbox.cashfree.com/pg/orders/{order_id}/payments',
  
  // Payment URLs
  PAYMENT_URL: 'https://sandbox.cashfree.com/pg/orders/{order_id}/payments',
  
  // Environment
  ENVIRONMENT: 'TEST' as 'TEST' | 'PRODUCTION',
};

/**
 * Instructions to get TEST credentials:
 * 1. Go to https://sandbox.cashfree.com/
 * 2. Sign up/Login to your account
 * 3. Navigate to Developer → API Keys
 * 4. Copy your App ID and Secret Key
 * 5. Replace the values above
 */

