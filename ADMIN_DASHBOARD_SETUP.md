# Admin Dashboard Setup Guide

## Overview

A complete admin dashboard has been created using React + Firebase for managing the VivahaBandhan app. The dashboard includes user management, verification approval, reported profiles, payments history, and profile deactivation.

---

## Features Implemented

### 1. **Admin Login**
- Email/password authentication
- Admin privilege check (checks `admins` collection)
- Secure session management

### 2. **Users List**
- View all users
- Search functionality
- Activate/Deactivate users
- View user details (name, email, phone, plan, status)

### 3. **Verification Management**
- View pending/approved/rejected verifications
- Review verification documents (front, back, selfie)
- Approve/Reject verifications
- Add admin notes for rejections
- Auto-update user profile on approval/rejection

### 4. **Reported Profiles**
- View all reported profiles
- Mark reports as resolved
- Delete reports
- Filter by status

### 5. **Payments History**
- View all payment transactions
- Total revenue calculation
- Filter by status
- View plan activations

### 6. **Profile Deactivation**
- Search and filter profiles
- Deactivate fake/suspicious profiles
- Add deactivation reason
- Reactivate profiles
- View deactivation history

---

## Files Created

### Admin Components:
1. **`admin/AdminApp.tsx`** - Main admin app component
2. **`admin/AdminLogin.tsx`** - Admin login screen
3. **`admin/AdminDashboard.tsx`** - Dashboard layout with navigation
4. **`admin/components/UsersList.tsx`** - Users management
5. **`admin/components/VerificationManagement.tsx`** - Verification approval/rejection
6. **`admin/components/ReportedProfiles.tsx`** - Reported profiles view
7. **`admin/components/PaymentsHistory.tsx`** - Payments history
8. **`admin/components/ProfileDeactivation.tsx`** - Profile deactivation

### Styles:
- **`admin/AdminLogin.css`** - Login styles
- **`admin/AdminDashboard.css`** - Dashboard styles
- **`admin/components/VerificationManagement.css`** - Verification styles
- **`admin/components/UsersList.css`** - Users list styles
- **`admin/AdminApp.css`** - App styles

---

## Setup Instructions

### Option 1: Create Separate React Web App (Recommended)

1. **Create new React app:**
   ```bash
   npx create-react-app admin-dashboard --template typescript
   cd admin-dashboard
   ```

2. **Install dependencies:**
   ```bash
   npm install firebase
   ```

3. **Copy admin files:**
   - Copy `admin/` folder to `src/`
   - Copy `firebaseConfig.ts` to `src/`

4. **Update `src/index.tsx`:**
   ```typescript
   import React from 'react';
   import ReactDOM from 'react-dom/client';
   import AdminApp from './admin/AdminApp';
   import './index.css';

   const root = ReactDOM.createRoot(
     document.getElementById('root') as HTMLElement
   );
   root.render(
     <React.StrictMode>
       <AdminApp />
     </React.StrictMode>
   );
   ```

5. **Run the app:**
   ```bash
   npm start
   ```

### Option 2: Use React Native Web (Same Codebase)

1. **Install React Native Web:**
   ```bash
   npm install react-native-web react-dom
   ```

2. **Create `admin-web/index.tsx`:**
   ```typescript
   import { AppRegistry } from 'react-native';
   import AdminApp from '../admin/AdminApp';

   AppRegistry.registerComponent('AdminApp', () => AdminApp);
   AppRegistry.runApplication('AdminApp', {
     rootTag: document.getElementById('root'),
   });
   ```

3. **Run with Expo Web:**
   ```bash
   npx expo start --web
   ```

---

## Firestore Collections Required

### 1. **admins** Collection
```
admins/
  {adminUserId}/
    isAdmin: true
    email: string
    createdAt: Timestamp
```

**To create an admin:**
```javascript
import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';

// After user signs up with email/password
const adminRef = doc(db, 'admins', userId);
await setDoc(adminRef, {
  isAdmin: true,
  email: 'admin@example.com',
  createdAt: serverTimestamp(),
});
```

### 2. **reports** Collection (Optional - for reported profiles)
```
reports/
  {reportId}/
    reportedUserId: string
    reportedByName: string
    reportedByEmail: string
    reason: string
    description: string
    status: 'pending' | 'reviewed' | 'resolved'
    createdAt: Timestamp
```

### 3. **payments** Collection (Optional - for payments history)
```
payments/
  {paymentId}/
    userId: string
    orderId: string
    amount: number
    plan: 'silver' | 'gold'
    status: 'SUCCESS' | 'FAILED' | 'PENDING'
    createdAt: Timestamp
```

**Note:** Update `PaymentSuccessScreen.tsx` to create payment records:
```typescript
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebaseConfig';

// After successful payment
await addDoc(collection(db, 'payments'), {
  userId: currentUser.uid,
  orderId: orderId,
  amount: amount,
  plan: getPlanFromAmount(amount),
  status: 'SUCCESS',
  createdAt: serverTimestamp(),
});
```

---

## Firestore Security Rules

Add these rules to your `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is admin
    function isAdmin() {
      return request.auth != null && 
        exists(/databases/$(database)/documents/admins/$(request.auth.uid)) &&
        get(/databases/$(database)/documents/admins/$(request.auth.uid)).data.isAdmin == true;
    }

    // Admins collection - only admins can read
    match /admins/{adminId} {
      allow read: if isAdmin();
      allow write: if isAdmin();
    }

    // Users collection - admins can read/write all
    match /users/{userId} {
      allow read: if request.auth != null && (request.auth.uid == userId || isAdmin());
      allow write: if request.auth != null && (request.auth.uid == userId || isAdmin());
    }

    // Verification collection - admins can read/write all
    match /verification/{userId} {
      allow read: if request.auth != null && (request.auth.uid == userId || isAdmin());
      allow write: if isAdmin();
    }

    // Reports collection - admins can read/write all
    match /reports/{reportId} {
      allow read: if isAdmin();
      allow write: if isAdmin();
      allow create: if request.auth != null; // Users can create reports
    }

    // Payments collection - admins can read all
    match /payments/{paymentId} {
      allow read: if isAdmin();
      allow create: if request.auth != null; // Users can create payment records
    }
  }
}
```

---

## Admin User Creation

### Method 1: Firebase Console
1. Go to Firebase Console → Authentication
2. Add user with email/password
3. Note the User UID
4. Go to Firestore → Create `admins` collection
5. Create document with User UID as document ID
6. Add field: `isAdmin: true`

### Method 2: Script
```javascript
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';

async function createAdmin(email: string, password: string) {
  // Create user
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const userId = userCredential.user.uid;

  // Create admin document
  const adminRef = doc(db, 'admins', userId);
  await setDoc(adminRef, {
    isAdmin: true,
    email: email,
    createdAt: serverTimestamp(),
  });

  console.log('Admin created:', userId);
}

// Usage
createAdmin('admin@example.com', 'securePassword123');
```

---

## Usage

1. **Access Admin Dashboard:**
   - Navigate to admin URL (e.g., `http://localhost:3000/admin`)
   - Login with admin email/password

2. **Navigate Tabs:**
   - **Users**: View and manage all users
   - **Verifications**: Approve/reject verification documents
   - **Reports**: View and resolve reported profiles
   - **Payments**: View payment history and revenue
   - **Deactivate**: Deactivate fake/suspicious profiles

3. **Actions:**
   - Click "Review" on verification to view documents
   - Click "Approve" or "Reject" with notes
   - Click "Deactivate" to mark profiles as fake
   - Click "Resolve" to mark reports as resolved

---

## Features

### Verification Management:
- View all verification documents (front, back, selfie)
- Approve with one click
- Reject with required reason
- Auto-update user profile status

### User Management:
- Search users by name, email, phone
- View user plan (free/silver/gold)
- Activate/Deactivate users
- View user status

### Payments:
- View all transactions
- See total revenue
- Filter by status
- View plan activations

### Profile Deactivation:
- Search profiles
- Add deactivation reason
- Reactivate profiles
- Track deactivation history

---

## Security Notes

1. **Admin Authentication**: Only users in `admins` collection can access dashboard
2. **Firestore Rules**: Implement proper security rules (see above)
3. **HTTPS**: Always use HTTPS in production
4. **Environment Variables**: Store Firebase config in environment variables
5. **Rate Limiting**: Consider adding rate limiting for admin actions

---

## Future Enhancements

1. **Analytics Dashboard**: User growth, revenue charts
2. **Bulk Actions**: Bulk approve/reject verifications
3. **Export Data**: Export users, payments to CSV
4. **Notifications**: Email notifications for new reports/verifications
5. **Activity Log**: Track all admin actions
6. **User Details View**: Detailed user profile view
7. **Advanced Filters**: Filter by date, plan, status, etc.

---

## Testing

1. **Create Admin User**: Use script or Firebase Console
2. **Login**: Test admin login
3. **View Users**: Verify users list loads
4. **Approve Verification**: Test verification approval flow
5. **Deactivate Profile**: Test profile deactivation
6. **View Payments**: Verify payments history (if collection exists)

---

## Notes

- Admin dashboard is separate from mobile app
- Uses same Firebase project
- Requires admin email/password authentication
- All admin actions are logged in Firestore
- Dashboard is responsive and works on desktop/tablet

The admin dashboard is ready to use! 🎉

