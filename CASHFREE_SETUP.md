# Cashfree Payment Gateway Integration (TEST MODE)

## ✅ Setup Complete

Your Expo React Native app is now configured with Cashfree Payment Gateway in TEST MODE.

## 📋 Files Created

1. **`config/cashfreeConfig.ts`** - Configuration file with TEST credentials
2. **`utils/cashfree/cashfreeService.ts`** - Payment service with all Cashfree functions
3. **`screens/TestPaymentScreen.tsx`** - Payment screen with amount input
4. **`screens/PaymentSuccessScreen.tsx`** - Success screen after payment
5. **`screens/PaymentFailedScreen.tsx`** - Failure screen for failed payments

## 🔧 Setup Instructions

### Step 1: Get Cashfree TEST Credentials

1. Go to [Cashfree Sandbox Dashboard](https://sandbox.cashfree.com/)
2. Sign up or login to your account
3. Navigate to **Developer → API Keys**
4. Copy your:
   - **App ID** (x-client-id)
   - **Secret Key** (x-client-secret)

### Step 2: Configure Credentials

Open `config/cashfreeConfig.ts` and replace:

```typescript
APP_ID: 'YOUR_TEST_APP_ID_HERE',
SECRET_KEY: 'YOUR_TEST_SECRET_KEY_HERE',
```

With your actual TEST credentials.

### Step 3: Test the Integration

1. Navigate to TestPaymentScreen in your app:
   ```typescript
   navigation.navigate('TestPayment');
   ```

2. Enter an amount (minimum ₹1)

3. Click "Pay Now"

4. Payment page will open in browser

5. Use test card details:
   - **Card Number**: `4111 1111 1111 1111`
   - **CVV**: Any 3 digits (e.g., `123`)
   - **Expiry**: Any future date (e.g., `12/25`)
   - **OTP**: `123456`

6. Complete the payment

7. Check transactions in Cashfree Dashboard → Transactions (Test Mode)

## 🎯 Available Functions

### From `cashfreeService.ts`:

```typescript
// Create an order
const order = await createOrder(100, {
  customer_name: 'John Doe',
  customer_email: 'john@example.com',
  customer_phone: '9999999999'
});

// Generate payment session
const session = await generateToken(order.order_id);

// Start payment (opens browser)
await startPayment(order.order_id, session.payment_session_id);

// Check payment status
const status = await checkPaymentStatus(order.order_id);

// Complete payment flow (all-in-one)
const result = await processPayment(100, customerDetails);
```

## 📱 Navigation Routes

- **TestPayment** - Payment screen
- **PaymentSuccess** - Success screen (requires `orderId` and `amount` params)
- **PaymentFailed** - Failure screen (requires `error` and optional `orderId` params)

## 🔒 Security Notes

- ⚠️ **Never commit credentials to git**
- ✅ Add `config/cashfreeConfig.ts` to `.gitignore` for production
- ✅ Use environment variables or secure storage for production
- ✅ Always use TEST mode during development

## 🚀 Production Setup

When ready for production:

1. Get production credentials from [Cashfree Dashboard](https://www.cashfree.com/)
2. Update `CASHFREE_CONFIG`:
   - Change `BASE_URL` to production URL
   - Update `APP_ID` and `SECRET_KEY` with production values
   - Set `ENVIRONMENT` to `'PRODUCTION'`

## 📊 Testing Checklist

- [ ] Credentials configured in `cashfreeConfig.ts`
- [ ] TestPaymentScreen accessible
- [ ] Order creation works
- [ ] Payment page opens in browser
- [ ] Test payment completes successfully
- [ ] Success screen shows correct order details
- [ ] Failed payment shows error screen
- [ ] Transactions visible in Cashfree Dashboard

## 🐛 Troubleshooting

### "Failed to create order"
- Check if credentials are correct
- Verify internet connection
- Check Cashfree Dashboard for API status

### "Payment page not opening"
- Ensure `expo-web-browser` is installed
- Check Android permissions (INTERNET)
- Verify payment URL is correct

### "Payment status not updating"
- Payment status check happens after browser closes
- Use webhooks for real-time updates in production
- Manually check status in Cashfree Dashboard

## 📚 Resources

- [Cashfree Documentation](https://docs.cashfree.com/)
- [Cashfree Sandbox](https://sandbox.cashfree.com/)
- [Cashfree Test Cards](https://docs.cashfree.com/docs/testing)

---

**Note**: This integration uses Cashfree's Web Checkout, which is compatible with Expo SDK 54 managed workflow. For production, consider implementing webhooks for better payment status handling.

