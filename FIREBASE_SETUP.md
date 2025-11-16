# Firebase Backend Setup Guide for Vivahabhandan

## 📋 Overview

This guide will help you set up Firebase backend for the Vivahabhandan Expo React Native app.

## 🔧 Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `vivahabhandan` (or your preferred name)
4. Follow the setup wizard
5. Enable **Authentication**, **Firestore Database**, and **Storage**

## 🔑 Step 2: Get Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to **Your apps** section
3. Click **Web** icon (`</>`) to add a web app
4. Register your app with a nickname
5. Copy the Firebase configuration object

## ⚙️ Step 3: Update firebaseConfig.ts

Open `firebaseConfig.ts` in the root folder and replace the placeholder values:

```typescript
export const firebaseConfig = {
  apiKey: 'YOUR_ACTUAL_API_KEY',
  authDomain: 'your-project.firebaseapp.com',
  projectId: 'your-project-id',
  storageBucket: 'your-project-id.appspot.com',
  messagingSenderId: '123456789',
  appId: '1:123456789:web:abcdef',
};
```

## 🔐 Step 4: Enable Authentication Methods

1. Go to **Authentication** → **Sign-in method**
2. Enable **Email/Password** provider
3. Optionally enable **Phone** provider for OTP authentication

## 💾 Step 5: Set Up Firestore Database

1. Go to **Firestore Database** → **Create database**
2. Start in **test mode** (we'll add security rules later)
3. Choose a location (preferably closest to your users)

## 📦 Step 6: Set Up Storage

1. Go to **Storage** → **Get started**
2. Start in **test mode**
3. Choose same location as Firestore

## 🛡️ Step 7: Deploy Security Rules

1. Copy the contents of `firestore.rules`
2. Go to **Firestore Database** → **Rules** tab
3. Paste the rules and click **Publish**

## 📱 Step 8: Test the Integration

The Firebase backend is now integrated! Here's how to use it:

### Authentication Example

```typescript
import { useAuth } from '../hooks/useAuth';

function MyComponent() {
  const { user, loading, login, register, logout } = useAuth();

  const handleRegister = async () => {
    try {
      await register('user@example.com', 'password123', {
        fullName: 'John Doe',
        phoneNumber: '+1234567890',
      });
    } catch (error) {
      console.error('Registration failed:', error);
    }
  };

  return (
    // Your component JSX
  );
}
```

### Firestore Example

```typescript
import { saveUserProfile, getUserProfile } from '../utils/firebase/firestore';

// Save profile
await saveUserProfile(userId, {
  name: 'John Doe',
  age: 28,
  gender: 'Male',
  caste: 'Brahmin',
  location: {
    state: 'Telangana',
    district: 'Hyderabad',
    city: 'Hyderabad',
  },
});

// Get profile
const profile = await getUserProfile(userId);
```

### Storage Example

```typescript
import { uploadUserPhoto } from '../utils/firebase/storage';

// Upload photo
const photoURL = await uploadUserPhoto(imageUri, userId, 0);
```

## 📁 File Structure

```
vivahabhandan/
├── firebaseConfig.ts          # Firebase configuration
├── firestore.rules            # Firestore security rules
├── hooks/
│   └── useAuth.ts            # Authentication hook
└── utils/
    └── firebase/
        ├── index.ts          # Exports all utilities
        ├── auth.ts           # Authentication functions
        ├── firestore.ts      # Firestore functions
        ├── storage.ts        # Storage functions
        └── registration.ts  # Registration completion helper
```

## 🔄 Registration Flow Integration

The registration screens are ready to use Firebase. To complete registration:

```typescript
import { completeRegistration } from '../utils/firebase/registration';
import { getCurrentUser } from '../utils/firebase/auth';

const user = getCurrentUser();
if (user) {
  await completeRegistration(user, {
    fullName: 'John Doe',
    gender: 'Male',
    dateOfBirth: '01/01/1995',
    // ... other fields
    photos: [photoUri1, photoUri2],
  });
}
```

## ✅ Verification Checklist

- [ ] Firebase project created
- [ ] Configuration added to `firebaseConfig.ts`
- [ ] Authentication enabled (Email/Password)
- [ ] Firestore database created
- [ ] Storage bucket created
- [ ] Security rules deployed
- [ ] App builds without errors
- [ ] Authentication works
- [ ] Firestore operations work
- [ ] Storage uploads work

## 🐛 Troubleshooting

### "Firebase: Error (auth/invalid-api-key)"
- Make sure you've updated `firebaseConfig.ts` with actual values

### "Firebase: Error (auth/network-request-failed)"
- Check your internet connection
- Verify Firebase project is active

### "Permission denied" in Firestore
- Make sure security rules are deployed
- Check that user is authenticated

### Storage upload fails
- Verify Storage is enabled in Firebase Console
- Check security rules for Storage

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [React Native Firebase Guide](https://rnfirebase.io/)
- [Expo Firebase Setup](https://docs.expo.dev/guides/using-firebase/)

