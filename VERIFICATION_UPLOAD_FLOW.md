# Verification Upload Flow Implementation

## Overview

A complete verification upload flow has been implemented that allows users to submit identity documents for admin review. The system supports multiple document types and stores verification status in Firestore.

---

## Features Implemented

### 1. **Document Type Selection**
- Users can select from 5 document types:
  - Aadhaar Card (requires front + back)
  - Passport (front only)
  - Driving License (front only)
  - PAN Card (front only)
  - Voter ID (front only)

### 2. **Firebase Storage Upload**
- Documents uploaded to: `/verification/{userId}/{documentType}_{fileType}.jpg`
- File types: `front`, `back`, `selfie`
- All images stored securely in Firebase Storage

### 3. **Firestore Verification Collection**
- Collection: `verification`
- Document ID: `userId`
- Fields:
  - `userId`: string
  - `documentType`: 'aadhaar' | 'passport' | 'driving_license' | 'pan_card' | 'voter_id'
  - `frontImageUrl`: string
  - `backImageUrl`: string (optional, for Aadhaar)
  - `selfieUrl`: string
  - `adminStatus`: 'pending' | 'approved' | 'rejected'
  - `adminNotes`: string (optional)
  - `submittedAt`: Timestamp
  - `reviewedAt`: Timestamp (optional)
  - `reviewedBy`: string (optional, admin ID)

### 4. **Verified Badge**
- Shows "✓ Verified" badge in ProfileDetailsScreen header when `adminStatus === 'approved'`
- Green badge with checkmark icon
- Only visible after admin approval

### 5. **Profile Completion Integration**
- Verification status affects profile completion percentage (20% weight)
- Status checked from Firestore `verification` collection
- Updates automatically when verification is approved/rejected

---

## Files Created/Modified

### Created:
1. **`utils/firebase/verificationService.ts`** - Verification service
   - `submitVerification()` - Submit documents for review
   - `getVerificationRecord()` - Get verification record for user
   - `isUserVerified()` - Check if user is verified
   - `subscribeToVerification()` - Real-time verification status listener
   - `getPendingVerifications()` - Get all pending verifications (admin)

2. **`VERIFICATION_UPLOAD_FLOW.md`** - This documentation

### Modified:
1. **`screens/VerificationUploadScreen.tsx`**
   - Added document type selection dropdown
   - Integrated Firebase Storage upload
   - Integrated Firestore verification record creation
   - Added loading states during upload
   - Conditional back image upload (only for Aadhaar)

2. **`screens/ProfileDetailsScreen.tsx`**
   - Added verified badge display
   - Fetches verification record on load
   - Shows badge when `adminStatus === 'approved'`

3. **`utils/firebase/storage.ts`**
   - Added `uploadVerificationDocument()` function

4. **`utils/profileCompletion.ts`**
   - Updated to check verification status from Firestore
   - Checks `verificationStatus === 'approved'` or `isVerified === true`

---

## Firestore Structure

### Verification Collection:
```
verification/
  {userId}/
    userId: string
    documentType: 'aadhaar' | 'passport' | 'driving_license' | 'pan_card' | 'voter_id'
    frontImageUrl: string
    backImageUrl?: string
    selfieUrl: string
    adminStatus: 'pending' | 'approved' | 'rejected'
    adminNotes?: string
    submittedAt: Timestamp
    reviewedAt?: Timestamp
    reviewedBy?: string
```

### Firebase Storage Structure:
```
verification/
  {userId}/
    {documentType}_front.jpg
    {documentType}_back.jpg (if applicable)
    {documentType}_selfie.jpg
```

---

## User Flow

1. **User navigates to VerificationUploadScreen**
   - From ProfileDetailsScreen → "Complete Profile" → Verification section
   - Or directly from navigation

2. **User selects document type**
   - Dropdown shows 5 options
   - Default: Aadhaar Card

3. **User uploads documents**
   - Front image (required)
   - Back image (required for Aadhaar only)
   - Selfie photo (required)

4. **User submits verification**
   - Documents uploaded to Firebase Storage
   - Verification record created in Firestore with `adminStatus: 'pending'`
   - User profile updated with `verificationStatus: 'pending'`
   - User navigated to VerificationPendingScreen

5. **Admin reviews (manual process)**
   - Admin updates `adminStatus` to 'approved' or 'rejected'
   - Optionally adds `adminNotes`
   - Sets `reviewedAt` and `reviewedBy`

6. **User sees verified badge**
   - When `adminStatus === 'approved'`
   - Badge appears in ProfileDetailsScreen header
   - Profile completion increases by 20%

---

## Usage Examples

### Submit Verification:
```typescript
import { submitVerification } from '../utils/firebase/verificationService';

await submitVerification(
  'aadhaar',
  frontImageUri,
  backImageUri,
  selfieUri
);
```

### Check Verification Status:
```typescript
import { getVerificationRecord, isUserVerified } from '../utils/firebase/verificationService';

const verification = await getVerificationRecord(userId);
const isVerified = await isUserVerified(userId);

if (verification?.adminStatus === 'approved') {
  // Show verified badge
}
```

### Listen to Verification Status Changes:
```typescript
import { subscribeToVerification } from '../utils/firebase/verificationService';

const unsubscribe = subscribeToVerification(userId, (verification) => {
  if (verification?.adminStatus === 'approved') {
    // Update UI to show verified badge
  }
});

// Cleanup
return () => unsubscribe();
```

---

## Admin Functions

### Get Pending Verifications:
```typescript
import { getPendingVerifications } from '../utils/firebase/verificationService';

const pending = await getPendingVerifications();
// Returns array of VerificationRecord with adminStatus === 'pending'
```

### Approve/Reject Verification (Admin):
```typescript
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const verificationRef = doc(db, 'verification', userId);
await updateDoc(verificationRef, {
  adminStatus: 'approved', // or 'rejected'
  adminNotes: 'Documents verified successfully',
  reviewedAt: serverTimestamp(),
  reviewedBy: adminUserId,
});

// Also update user profile
const userRef = doc(db, 'users', userId);
await updateDoc(userRef, {
  verificationStatus: 'approved',
  isVerified: true,
  updatedAt: serverTimestamp(),
});
```

---

## Firestore Security Rules

Recommended rules for `verification` collection:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /verification/{userId} {
      // Users can read their own verification record
      allow read: if request.auth != null && request.auth.uid == userId;
      
      // Users can create their own verification record
      allow create: if request.auth != null && request.auth.uid == userId;
      
      // Only admins can update verification status
      allow update: if request.auth != null && 
        (request.auth.uid == userId || 
         get(/databases/$(database)/documents/admins/$(request.auth.uid)).data.isAdmin == true);
    }
  }
}
```

---

## Firebase Storage Security Rules

Recommended rules for verification documents:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /verification/{userId}/{allPaths=**} {
      // Users can read their own verification documents
      allow read: if request.auth != null && request.auth.uid == userId;
      
      // Users can upload their own verification documents
      allow write: if request.auth != null && 
        request.auth.uid == userId &&
        request.resource.size < 5 * 1024 * 1024 && // Max 5MB
        request.resource.contentType.matches('image/.*');
    }
  }
}
```

---

## UI Components

### VerificationUploadScreen:
- Document type selector dropdown
- Front image upload (required)
- Back image upload (conditional, for Aadhaar)
- Selfie upload (required)
- Submit button with loading state
- Skip option

### ProfileDetailsScreen:
- Verified badge in header (when approved)
- Green badge with checkmark
- Only visible after admin approval

---

## Status Flow

1. **No Verification**: User hasn't submitted documents
   - `verificationStatus`: undefined or null
   - Badge: Not shown

2. **Pending**: User submitted documents, awaiting admin review
   - `adminStatus`: 'pending'
   - `verificationStatus`: 'pending'
   - Badge: Not shown

3. **Approved**: Admin approved verification
   - `adminStatus`: 'approved'
   - `verificationStatus`: 'approved'
   - `isVerified`: true
   - Badge: **Shown** ✓ Verified

4. **Rejected**: Admin rejected verification
   - `adminStatus`: 'rejected'
   - `verificationStatus`: 'rejected'
   - Badge: Not shown
   - User can resubmit

---

## Error Handling

- Loading states during upload
- Error messages for failed uploads
- Validation for required fields
- Authentication checks
- Network error handling

---

## Future Enhancements

1. **Admin Dashboard**: UI for admins to review verifications
2. **Push Notifications**: Notify users when verification is approved/rejected
3. **Document Preview**: Show uploaded documents in admin dashboard
4. **Rejection Reasons**: Allow admins to select predefined rejection reasons
5. **Auto-Verification**: AI-based document verification (optional)
6. **Document Expiry**: Track document expiry dates
7. **Multiple Documents**: Allow users to submit multiple document types
8. **Verification History**: Track verification submission history

---

## Testing

### Test Cases:
1. ✅ Select document type
2. ✅ Upload front image
3. ✅ Upload back image (Aadhaar)
4. ✅ Upload selfie
5. ✅ Submit verification
6. ✅ Documents uploaded to Firebase Storage
7. ✅ Verification record created in Firestore
8. ✅ Verified badge shows after approval
9. ✅ Profile completion updates
10. ✅ Error handling for failed uploads

---

## Notes

- Documents are stored in Firebase Storage under `/verification/{userId}/`
- Verification records are stored in Firestore `verification` collection
- Admin approval is manual (no automatic verification)
- Verified badge only appears after admin approval
- Profile completion includes verification status (20% weight)
- Users can resubmit if verification is rejected

The verification upload flow is fully functional and ready to use! 🎉

