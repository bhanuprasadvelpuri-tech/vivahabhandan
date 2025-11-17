# Firebase Security Rules Documentation

## Overview

Comprehensive Firestore security rules that protect user data, premium plans, verification documents, and chat threads.

---

## Security Principles

1. **Authentication Required**: All operations require authenticated users
2. **Principle of Least Privilege**: Users can only access their own data
3. **Premium Plan Protection**: Premium plan data is only accessible to the owner
4. **Verification Document Protection**: Only users and admins can access verification documents
5. **Chat Thread Protection**: Only chat members can access their chat threads and messages

---

## Collections and Rules

### 1. **Users Collection** (`/users/{userId}`)

#### Rules:
- ✅ **Read Own Profile**: Users can read their complete profile including premium plan data
- ✅ **Read Other Profiles**: Users can read other users' profiles BUT premium plan fields are excluded
- ✅ **Create Own Profile**: Users can create their own profile (premium fields cannot be set during creation)
- ✅ **Update Own Profile**: Users can update their profile BUT cannot modify premium plan fields
- ✅ **Admin Access**: Admins can read/write all user data including premium plans
- ❌ **Delete**: Denied for all users

#### Protected Premium Fields:
- `plan` - Plan type (free/silver/gold)
- `planExpiry` - Plan expiration date
- `planActivatedAt` - Plan activation timestamp
- `planDuration` - Plan duration in days

#### Example:
```javascript
// ✅ User can read their own profile with premium data
getDoc(doc(db, 'users', currentUser.uid))

// ✅ User can read other users' profiles (premium fields excluded)
getDoc(doc(db, 'users', otherUserId))

// ❌ User cannot update their own premium plan
updateDoc(doc(db, 'users', currentUser.uid), { plan: 'gold' }) // DENIED
```

---

### 2. **Verification Collection** (`/verification/{userId}`)

#### Rules:
- ✅ **Read Own Verification**: Users can read their own verification documents
- ✅ **Create Own Verification**: Users can create their own verification document (status must be 'pending')
- ✅ **Update Own Verification**: Users can update their verification BUT cannot change admin status or notes
- ✅ **Admin Access**: Admins can read/write all verification documents
- ❌ **Access Other Users**: Users cannot access other users' verification documents
- ❌ **Delete**: Denied for all users

#### Protected Fields:
- `adminStatus` - Cannot be modified by users
- `adminNotes` - Cannot be modified by users
- `reviewedAt` - Cannot be modified by users
- `reviewedBy` - Cannot be modified by users

#### Example:
```javascript
// ✅ User can read their own verification
getDoc(doc(db, 'verification', currentUser.uid))

// ✅ User can create their own verification
setDoc(doc(db, 'verification', currentUser.uid), {
  adminStatus: 'pending',
  // ... other fields
})

// ❌ User cannot read other users' verification
getDoc(doc(db, 'verification', otherUserId)) // DENIED

// ❌ User cannot change admin status
updateDoc(doc(db, 'verification', currentUser.uid), {
  adminStatus: 'approved' // DENIED
})
```

---

### 3. **Chats Collection** (`/chats/{chatId}`)

#### Rules:
- ✅ **Read Own Chats**: Users can read chats they are members of
- ✅ **Create Chats**: Users can create chats if they are included in members array
- ✅ **Update Own Chats**: Users can update chats they are members of (for lastMessage, timestamp)
- ✅ **Admin Access**: Admins can read all chats
- ❌ **Access Other Chats**: Users cannot access chats they are not members of
- ❌ **Modify Members**: Users cannot modify the members array
- ❌ **Delete**: Denied for all users

#### Example:
```javascript
// ✅ User can read chats they are members of
getDoc(doc(db, 'chats', chatId)) // Only if user is in members array

// ✅ User can create a chat
setDoc(doc(db, 'chats', chatId), {
  members: [currentUser.uid, otherUserId],
  // ...
})

// ❌ User cannot read chats they are not members of
getDoc(doc(db, 'chats', otherChatId)) // DENIED if not a member

// ❌ User cannot modify members array
updateDoc(doc(db, 'chats', chatId), {
  members: [currentUser.uid] // DENIED
})
```

---

### 4. **Messages Subcollection** (`/chats/{chatId}/messages/{messageId}`)

#### Rules:
- ✅ **Read Own Messages**: Users can read messages in chats they are members of
- ✅ **Create Messages**: Users can create messages in chats they are members of
- ✅ **Update Own Messages**: Users can update their own messages (e.g., mark as read)
- ✅ **Admin Access**: Admins can read all messages
- ❌ **Access Other Messages**: Users cannot access messages in chats they are not members of
- ❌ **Modify Content**: Users cannot modify message text, senderId, or timestamp
- ❌ **Delete**: Denied for all users

#### Example:
```javascript
// ✅ User can read messages in their chats
getDocs(collection(db, 'chats', chatId, 'messages')) // Only if user is a member

// ✅ User can send messages
addDoc(collection(db, 'chats', chatId, 'messages'), {
  senderId: currentUser.uid,
  text: 'Hello',
  // ...
})

// ❌ User cannot modify message content
updateDoc(doc(db, 'chats', chatId, 'messages', messageId), {
  text: 'Modified' // DENIED
})

// ✅ User can mark messages as read
updateDoc(doc(db, 'chats', chatId, 'messages', messageId), {
  read: true // ALLOWED
})
```

---

### 5. **Payments Collection** (`/payments/{paymentId}`)

#### Rules:
- ✅ **Create Own Payments**: Users can create their own payment records
- ✅ **Read Own Payments**: Users can read their own payment records
- ✅ **Admin Access**: Admins can read all payment records
- ❌ **Update/Delete**: Denied for all users (payments are immutable)

#### Example:
```javascript
// ✅ User can create their own payment record
addDoc(collection(db, 'payments'), {
  userId: currentUser.uid,
  orderId: 'order123',
  amount: 999,
  // ...
})

// ✅ User can read their own payments
getDocs(query(collection(db, 'payments'), where('userId', '==', currentUser.uid)))

// ❌ User cannot update payments
updateDoc(doc(db, 'payments', paymentId), { status: 'SUCCESS' }) // DENIED
```

---

### 6. **Admins Collection** (`/admins/{adminId}`)

#### Rules:
- ✅ **Admin Only**: Only admins can read/write admin records
- ❌ **User Access**: Regular users cannot access admin records

---

### 7. **Reports Collection** (`/reports/{reportId}`)

#### Rules:
- ✅ **Create Reports**: Users can create reports
- ✅ **Read Own Reports**: Users can read their own reports
- ✅ **Admin Access**: Admins can read/write all reports
- ❌ **Access Other Reports**: Users cannot access other users' reports
- ❌ **Delete**: Denied for all users

---

### 8. **Interests Collection** (`/interests/{interestId}`)

#### Rules:
- ✅ **Create Interests**: Users can create interests they sent
- ✅ **Read Own Interests**: Users can read interests they sent or received
- ✅ **Update Received Interests**: Users can update interests they received (to accept/reject)
- ❌ **Modify IDs**: Users cannot modify fromId or toId
- ❌ **Delete**: Denied for all users

---

## Helper Functions

### `isAuthenticated()`
Checks if user is authenticated.

### `isAdmin()`
Checks if user is an admin by verifying `admins` collection.

### `isOwner(userId)`
Checks if authenticated user is the owner of the resource.

### `isChatMember(chatDoc)`
Checks if authenticated user is a member of the chat.

---

## Security Best Practices

1. **Always Authenticate**: All operations require authentication
2. **Validate Data**: Rules validate required fields and data types
3. **Prevent Escalation**: Users cannot modify sensitive fields (premium plans, admin status)
4. **Immutable Records**: Payments and reports cannot be deleted
5. **Chat Privacy**: Only chat members can access their chats and messages
6. **Admin Privileges**: Admins have read/write access to all collections

---

## Testing Security Rules

### Test Cases:

1. **User Profile Access**:
   - ✅ User can read their own profile
   - ✅ User can read other users' profiles (premium fields excluded)
   - ❌ User cannot update their premium plan

2. **Verification Documents**:
   - ✅ User can read their own verification
   - ❌ User cannot read other users' verification
   - ❌ User cannot change admin status

3. **Chat Threads**:
   - ✅ User can read chats they are members of
   - ❌ User cannot read chats they are not members of
   - ✅ User can send messages in their chats
   - ❌ User cannot modify message content

4. **Premium Plans**:
   - ✅ User can read their own premium plan
   - ❌ User cannot read other users' premium plans
   - ❌ User cannot modify their own premium plan (only via payment)

---

## Deployment

1. **Deploy Rules**:
   ```bash
   firebase deploy --only firestore:rules
   ```

2. **Test Rules**:
   Use Firebase Console → Firestore → Rules → Rules Playground

3. **Monitor**:
   Check Firebase Console → Firestore → Usage for rule violations

---

## Notes

- Rules are evaluated top-to-bottom
- First matching rule wins
- Default deny rule at the end prevents unauthorized access
- Admin checks require `admins` collection to exist
- Chat membership is checked via `members` array

---

## Security Checklist

- ✅ All operations require authentication
- ✅ Premium plan data protected
- ✅ Verification documents protected
- ✅ Chat threads protected (members only)
- ✅ Messages protected (chat members only)
- ✅ Payments immutable
- ✅ Admin-only collections protected
- ✅ Default deny rule in place

All security rules are production-ready! 🔒

