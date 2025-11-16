# Firebase Backend Integration - Quick Start

## ✅ What's Been Set Up

1. **Firebase Configuration** (`firebaseConfig.ts`)
   - Auth, Firestore, and Storage initialized
   - Singleton pattern to prevent multiple initializations

2. **Authentication Functions** (`utils/firebase/auth.ts`)
   - `registerUser()` - Create new user account
   - `loginUser()` - Sign in existing user
   - `logoutUser()` - Sign out current user
   - `sendPasswordReset()` - Send password reset email
   - `saveUserData()` - Save user data to Firestore

3. **Firestore Functions** (`utils/firebase/firestore.ts`)
   - `saveUserProfile()` - Save/update user profile
   - `getUserProfile()` - Get user profile by UID
   - `updateUser()` - Update user profile fields
   - `deleteUser()` - Delete user profile
   - `searchUsers()` - Search users with filters
   - `saveInterest()` - Save interest/match request
   - `getMatches()` - Get user's matches

4. **Storage Functions** (`utils/firebase/storage.ts`)
   - `uploadUserPhoto()` - Upload single photo
   - `uploadUserPhotos()` - Upload multiple photos
   - `getPhotoURL()` - Get photo download URL
   - `deletePhoto()` - Delete photo from storage

5. **Registration Helper** (`utils/firebase/registration.ts`)
   - `completeRegistration()` - Complete full registration flow

6. **Auth Hook** (`hooks/useAuth.ts`)
   - React hook for authentication state
   - Provides: `user`, `loading`, `error`, `login`, `register`, `logout`

7. **Security Rules** (`firestore.rules`)
   - User can read/write own profile
   - Users can read other profiles (for matching)
   - Interest management rules

## 🚀 Next Steps

1. **Update Firebase Config**
   - Open `firebaseConfig.ts`
   - Replace placeholder values with your Firebase project config

2. **Deploy Security Rules**
   - Copy `firestore.rules` content
   - Paste in Firebase Console → Firestore → Rules

3. **Test Integration**
   - Use `useAuth` hook in your components
   - Test registration/login flows

## 📝 Usage Examples

### Using Auth Hook

```typescript
import { useAuth } from '../hooks/useAuth';

function LoginScreen() {
  const { user, loading, login, error } = useAuth();

  const handleLogin = async () => {
    try {
      await login('user@example.com', 'password123');
      // User is now logged in
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  if (loading) return <Loading />;
  if (user) return <HomeScreen />;
  return <LoginForm onLogin={handleLogin} />;
}
```

### Complete Registration

```typescript
import { completeRegistration } from '../utils/firebase/registration';
import { getCurrentUser } from '../utils/firebase/auth';

const handleFinishRegistration = async () => {
  const user = getCurrentUser();
  if (!user) {
    Alert.alert('Error', 'Please login first');
    return;
  }

  try {
    await completeRegistration(user, {
      fullName: 'John Doe',
      gender: 'Male',
      dateOfBirth: '01/01/1995',
      motherTongue: 'Telugu',
      religion: 'Hindu',
      caste: 'Brahmin',
      height: "5'10\"",
      maritalStatus: 'Never Married',
      state: 'Telangana',
      district: 'Hyderabad',
      city: 'Hyderabad',
      ageMin: 25,
      ageMax: 35,
      preferredCaste: 'Any',
      preferredMaritalStatus: ['Never Married'],
      radius: 50,
      photos: [photoUri1, photoUri2, photoUri3],
      bio: 'Looking for a life partner...',
    });

    Alert.alert('Success', 'Registration completed!');
    navigation.navigate('HomeScreen');
  } catch (error) {
    Alert.alert('Error', error.message);
  }
};
```

## 🔗 Integration Points

The Firebase backend is ready to be integrated into:
- `RegistrationScreen.tsx` - Use `registerUser()` for account creation
- `LoginScreen.tsx` - Use `loginUser()` for authentication
- `RegistrationPhotoScreen.tsx` - Use `completeRegistration()` on finish
- `RegistrationLocationScreen.tsx` - Store location preferences

All functions are exported from `utils/firebase/index.ts` for easy importing.

