# Firebase Phone Authentication Setup

## Overview

The OTP authentication flow has been fully integrated with Firebase Phone Authentication. The implementation includes:

1. ✅ Firebase Phone Auth integration with reCAPTCHA verifier
2. ✅ Automatic OTP sending on screen load
3. ✅ OTP verification with Firebase
4. ✅ User profile storage in Firestore after successful verification
5. ✅ Navigation to Preferences screen after OTP success

---

## Implementation Details

### Files Created/Modified

1. **`utils/firebase/phoneAuth.ts`** - Firebase phone authentication utility
   - `sendOTP()` - Sends OTP to phone number with reCAPTCHA verification
   - `verifyOTP()` - Verifies the OTP code
   - `storeUserProfile()` - Stores user profile in Firestore
   - `getCurrentUserProfile()` - Retrieves current user profile
   - `signOut()` - Signs out the current user

2. **`screens/OTPVerificationScreen.tsx`** - Updated OTP verification screen
   - Accepts phone number and user data as route parameters
   - Automatically sends OTP on screen load
   - Verifies OTP with Firebase
   - Stores user profile in Firestore
   - Navigates to Preferences screen on success

3. **`screens/LoginScreen.tsx`** - Updated to navigate to OTP screen
   - Passes phone number to OTP verification screen

4. **`screens/RegistrationScreen.tsx`** - Updated to navigate to OTP screen
   - Passes phone number and user data to OTP verification screen

---

## Firebase Configuration

### Required Setup

1. **Firebase Console Configuration:**
   - Enable Phone Authentication in Firebase Console
   - Configure reCAPTCHA verifier (invisible)
   - Set up Firestore database with `users` collection

2. **Firebase Config (`firebaseConfig.ts`):**
   ```typescript
   export const firebaseConfig = {
     apiKey: 'YOUR_KEY',
     authDomain: 'YOUR_APP.firebaseapp.com',
     projectId: 'YOUR_ID',
     storageBucket: 'YOUR_ID.appspot.com',
     messagingSenderId: '',
     appId: '',
   };
   ```

3. **Firestore Rules:**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```

---

## Usage Flow

### Registration Flow:
1. User enters phone number, name, gender, date of birth in `RegistrationScreen`
2. User clicks "Continue" → navigates to `OTPVerificationScreen` with user data
3. OTP is automatically sent via Firebase
4. User enters 6-digit OTP
5. On verification success:
   - User profile is stored in Firestore `users` collection
   - User is redirected to `RegistrationPreferencesScreen`

### Login Flow:
1. User enters phone number in `LoginScreen`
2. User clicks "Send OTP" → navigates to `OTPVerificationScreen`
3. OTP is automatically sent via Firebase
4. User enters 6-digit OTP
5. On verification success:
   - User profile is stored/updated in Firestore
   - User is redirected to `RegistrationPreferencesScreen`

---

## User Profile Structure in Firestore

```typescript
{
  uid: string;              // Firebase Auth UID
  phoneNumber: string;      // User's phone number
  fullName?: string;        // User's full name
  gender?: string;          // User's gender
  dateOfBirth?: string;     // User's date of birth
  email?: string;           // User's email (optional)
  createdAt: Date;          // Account creation timestamp
  updatedAt: Date;          // Last update timestamp
}
```

**Collection:** `users`  
**Document ID:** Firebase Auth UID

---

## reCAPTCHA Verifier

### For Web:
- Uses invisible reCAPTCHA verifier
- Automatically creates a hidden container element
- Works seamlessly with Firebase web SDK

### For React Native/Expo:
- Uses invisible reCAPTCHA verifier
- May require additional setup for production:
  - Consider using `expo-web-browser` for reCAPTCHA verification
  - Or use a WebView-based solution
  - Or use Firebase test phone numbers for development

---

## Error Handling

The implementation handles the following Firebase errors:

- `auth/invalid-phone-number` - Invalid phone number format
- `auth/too-many-requests` - Too many OTP requests
- `auth/quota-exceeded` - SMS quota exceeded
- `auth/missing-recaptcha-token` - reCAPTCHA verification failed
- `auth/invalid-verification-code` - Invalid OTP code
- `auth/code-expired` - OTP code expired
- `auth/session-expired` - OTP session expired

---

## Testing

### Test Phone Numbers (Firebase Console):
Firebase provides test phone numbers for development:
- Go to Firebase Console → Authentication → Sign-in method → Phone
- Use test phone numbers with test OTP codes (always: 123456)

### Manual Testing:
1. Enter a valid phone number (10 digits for India)
2. OTP should be sent automatically
3. Enter the OTP code received via SMS
4. Verify user profile is created in Firestore
5. Verify navigation to Preferences screen

---

## Important Notes

1. **Phone Number Format:**
   - Automatically formats to E.164 format (+91XXXXXXXXXX for India)
   - Supports both with and without country code

2. **OTP Timer:**
   - 60-second countdown timer
   - Resend OTP available after timer expires

3. **User Profile:**
   - Created/updated in Firestore on successful OTP verification
   - Uses Firebase Auth UID as document ID
   - Merges existing data if user already exists

4. **Navigation:**
   - Uses `navigation.replace()` to prevent going back to OTP screen
   - Redirects to `RegistrationPreferencesScreen` after success

---

## Troubleshooting

### OTP Not Sending:
- Check Firebase Console → Authentication → Phone is enabled
- Verify Firebase config is correct
- Check reCAPTCHA verifier initialization
- Check phone number format

### OTP Verification Failing:
- Verify OTP code is correct (6 digits)
- Check if OTP session expired (request new OTP)
- Verify Firebase Auth is properly configured

### User Profile Not Storing:
- Check Firestore rules allow write access
- Verify Firestore database is enabled
- Check network connectivity
- Review console logs for errors

---

## Next Steps

1. **Configure Firebase:**
   - Update `firebaseConfig.ts` with your Firebase credentials
   - Enable Phone Authentication in Firebase Console
   - Set up Firestore database

2. **Test the Flow:**
   - Test with Firebase test phone numbers
   - Test with real phone numbers (requires Firebase quota)

3. **Production Considerations:**
   - Set up proper Firestore security rules
   - Configure reCAPTCHA for production
   - Consider rate limiting for OTP requests
   - Add analytics for OTP success/failure rates

---

## Support

For issues or questions:
- Check Firebase Console for authentication logs
- Review Firestore console for data storage
- Check React Native/Expo logs for errors
- Refer to Firebase Phone Auth documentation

