# Security Recommendations

## Premium Plan Data Protection

### Current Implementation
Premium plan data (`plan`, `planExpiry`, `planActivatedAt`, `planDuration`) is stored in the `users` collection.

### Security Limitation
Firestore security rules cannot filter fields on read operations. When users read other users' profiles, premium fields will be visible in the response (though they cannot be modified).

### Recommended Solution: Separate Collection

**Option 1: Store Premium Data in Separate Collection** (Recommended)

Create a `premiumPlans` collection:

```javascript
// Structure
premiumPlans/{userId}/
  plan: 'silver' | 'gold'
  planExpiry: Timestamp
  planActivatedAt: Timestamp
  planDuration: number
```

**Benefits:**
- ✅ Complete isolation of premium data
- ✅ Users cannot read other users' premium plans
- ✅ Better security and privacy
- ✅ Easier to manage premium features

**Updated Rules:**
```javascript
match /premiumPlans/{userId} {
  // Only owner can read their premium plan
  allow read: if isOwner(userId);
  
  // Only payment system can create/update (via Cloud Functions)
  allow create, update: if false; // Handle via Cloud Functions
  
  // Admins can read all
  allow read: if isAdmin();
}
```

**Implementation:**
1. Create `premiumPlans` collection
2. Move premium fields from `users` to `premiumPlans`
3. Update `premiumService.ts` to read from `premiumPlans`
4. Use Cloud Functions to update premium plans after payment

---

### Current Workaround: App-Level Filtering

If keeping premium data in `users` collection:

**In `utils/firebase/firestore.ts`:**
```typescript
export const getUserProfile = async (uid: string, excludePremium: boolean = false): Promise<UserProfile | null> => {
  const userRef = doc(db, 'users', uid);
  const userDoc = await getDoc(userRef);
  
  if (userDoc.exists()) {
    const data = userDoc.data();
    
    // Filter premium fields when reading other users' profiles
    if (excludePremium && uid !== auth.currentUser?.uid) {
      const { plan, planExpiry, planActivatedAt, planDuration, ...profileData } = data;
      return profileData as UserProfile;
    }
    
    return data as UserProfile;
  }
  
  return null;
};
```

**Usage:**
```typescript
// Read own profile (includes premium data)
const ownProfile = await getUserProfile(currentUser.uid);

// Read other user's profile (premium data excluded)
const otherProfile = await getUserProfile(otherUserId, true);
```

---

## Verification Document Protection

### Current Implementation ✅
- Users can only read their own verification documents
- Users cannot modify admin status or notes
- Admins can read/write all verification documents

### Additional Recommendations

1. **Storage Security Rules**: Add Firebase Storage rules to protect verification images:
```javascript
match /verification/{userId}/{allPaths=**} {
  allow read: if request.auth != null && request.auth.uid == userId;
  allow write: if request.auth != null && request.auth.uid == userId;
  allow read, write: if isAdmin(); // Check admin status via Firestore
}
```

2. **Image URLs**: Store signed URLs with expiration for better security

---

## Chat Thread Protection

### Current Implementation ✅
- Only chat members can read/write chats
- Only chat members can read/send messages
- Members array cannot be modified

### Additional Recommendations

1. **Message Encryption**: Consider encrypting sensitive messages
2. **Message Retention**: Implement message retention policies
3. **Rate Limiting**: Add rate limiting for message sending (via Cloud Functions)

---

## Payment Protection

### Current Implementation ✅
- Users can create their own payment records
- Users can read their own payment records
- Payments are immutable (no updates/deletes)

### Additional Recommendations

1. **Server-Side Validation**: Validate payments server-side (Cloud Functions)
2. **Idempotency**: Use orderId to prevent duplicate payments
3. **Webhook Verification**: Verify payment webhooks server-side

---

## General Security Best Practices

1. **Input Validation**: Always validate input data
2. **Rate Limiting**: Implement rate limiting for API calls
3. **Error Messages**: Don't expose sensitive information in error messages
4. **Audit Logging**: Log all admin actions
5. **Regular Audits**: Regularly review security rules
6. **Testing**: Test security rules thoroughly before deployment

---

## Deployment Checklist

- [ ] Review all security rules
- [ ] Test rules in Firebase Console Rules Playground
- [ ] Deploy rules: `firebase deploy --only firestore:rules`
- [ ] Test authentication flows
- [ ] Test premium plan access
- [ ] Test verification document access
- [ ] Test chat thread access
- [ ] Monitor for rule violations
- [ ] Update app code to filter premium fields (if needed)

---

## Monitoring

1. **Firebase Console**: Check Firestore Usage for rule violations
2. **Cloud Logging**: Monitor security rule denials
3. **Alerts**: Set up alerts for suspicious activity

---

All security recommendations documented! 🔒

