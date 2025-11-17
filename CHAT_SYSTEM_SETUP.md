# Chat System Implementation

## Overview

A complete real-time chat system has been implemented using Firestore, with support for text and emoji messages.

---

## Features Implemented

### 1. **Firestore Chat Structure**
- **Collection:** `chats`
  - Document fields: `chatId`, `members[]`, `lastMessage`, `timestamp`, `createdAt`, `updatedAt`
- **Subcollection:** `messages` (under each chat document)
  - Document fields: `senderId`, `text`, `timestamp`, `read`

### 2. **Real-Time Message Listeners**
- `subscribeToMessages()` - Real-time listener for messages in a chat
- `subscribeToUserChats()` - Real-time listener for user's chat list
- Automatic updates when new messages arrive

### 3. **Chat Management**
- `createOrGetChat()` - Create or get existing chat between two users
- `sendMessage()` - Send a message in a chat
- `getUserChats()` - Get all chats for current user
- `getMessages()` - One-time fetch of messages
- `markMessagesAsRead()` - Mark messages as read

### 4. **Emoji Support**
- Emoji picker modal with common emojis
- Support for emoji input in text messages
- Native emoji keyboard support

### 5. **UI Components**
- **ChatListScreen** - List of all conversations
- **ChatScreen** - Individual chat conversation view

---

## Files Created/Modified

### Created:
1. **`utils/firebase/chatService.ts`** - Chat service for Firestore operations
   - `createOrGetChat()` - Create/get chat
   - `sendMessage()` - Send message
   - `getUserChats()` - Get user's chats
   - `subscribeToMessages()` - Real-time message listener
   - `subscribeToUserChats()` - Real-time chat list listener
   - `getMessages()` - One-time message fetch
   - `markMessagesAsRead()` - Mark as read

2. **`screens/ChatListScreen.tsx`** - Chat list screen
   - Shows all user's conversations
   - Real-time updates
   - Displays last message and timestamp

3. **`screens/ChatScreen.tsx`** - Individual chat screen
   - Real-time message display
   - Message input with emoji support
   - Auto-scroll to latest message
   - Keyboard handling

### Modified:
1. **`App.tsx`** - Added ChatListScreen and ChatScreen routes
2. **`screens/HomeScreen.tsx`** - Updated to navigate to ChatListScreen

---

## Firestore Structure

### Chats Collection:
```
chats/
  {chatId}/
    chatId: string
    members: string[]        // [userId1, userId2]
    lastMessage: string
    timestamp: Timestamp
    createdAt: Timestamp
    updatedAt: Timestamp
    
    messages/                // Subcollection
      {messageId}/
        senderId: string
        text: string
        timestamp: Timestamp
        read: boolean
```

### Chat ID Generation:
- Format: `{userId1}_{userId2}` (sorted alphabetically)
- Ensures unique chat ID for each pair of users

---

## Usage Examples

### Starting a Chat:
```typescript
import { createOrGetChat } from '../utils/firebase/chatService';

const chatId = await createOrGetChat(otherUserId);
navigation.navigate('ChatScreen', { chatId, otherUserId });
```

### Sending a Message:
```typescript
import { sendMessage } from '../utils/firebase/chatService';

await sendMessage(chatId, 'Hello! 👋');
```

### Listening to Messages:
```typescript
import { subscribeToMessages } from '../utils/firebase/chatService';

const unsubscribe = subscribeToMessages(chatId, (messages) => {
  console.log('New messages:', messages);
  // Update UI with messages
});

// Cleanup when component unmounts
return () => unsubscribe();
```

### Listening to Chat List:
```typescript
import { subscribeToUserChats } from '../utils/firebase/chatService';

const unsubscribe = subscribeToUserChats((chats) => {
  console.log('Updated chats:', chats);
  // Update chat list UI
});

// Cleanup when component unmounts
return () => unsubscribe();
```

---

## Chat Flow

1. **User clicks "Messages"** → Navigate to `ChatListScreen`
2. **ChatListScreen** → Shows all user's chats (real-time)
3. **User clicks a chat** → Navigate to `ChatScreen` with `chatId` and `otherUserId`
4. **ChatScreen** → 
   - Subscribes to messages (real-time)
   - Displays messages in chronological order
   - Shows input field with emoji picker
   - Sends messages on "Send" button

---

## Message Display

- **My Messages**: Right-aligned, red background (#D7263D)
- **Other Messages**: Left-aligned, white background
- **Avatars**: Shown for other user's messages (when message group changes)
- **Timestamps**: Relative time (e.g., "5m ago", "2h ago")
- **Auto-scroll**: Automatically scrolls to bottom on new messages

---

## Emoji Picker

- **12 Common Emojis**: 😊, ❤️, 👍, 👎, 😍, 😂, 😢, 😮, 😡, 🎉, 🙏, 💪
- **Modal Display**: Bottom sheet style
- **Quick Access**: Tap emoji button to open picker
- **Native Support**: Users can also use device emoji keyboard

---

## Real-Time Features

### Message Updates:
- New messages appear instantly
- No need to refresh or pull-to-refresh
- Works across multiple devices

### Chat List Updates:
- New chats appear automatically
- Last message updates in real-time
- Timestamp updates when new message arrives

---

## Firestore Security Rules

Recommended rules for `chats` collection:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /chats/{chatId} {
      // Users can read chats they are members of
      allow read: if request.auth != null && request.auth.uid in resource.data.members;
      
      // Users can create chats they are members of
      allow create: if request.auth != null && request.auth.uid in request.resource.data.members;
      
      // Users can update chats they are members of
      allow update: if request.auth != null && request.auth.uid in resource.data.members;
      
      match /messages/{messageId} {
        // Users can read messages in chats they are members of
        allow read: if request.auth != null && request.auth.uid in get(/databases/$(database)/documents/chats/$(chatId)).data.members;
        
        // Users can send messages in chats they are members of
        allow create: if request.auth != null && request.auth.uid in get(/databases/$(database)/documents/chats/$(chatId)).data.members && request.resource.data.senderId == request.auth.uid;
      }
    }
  }
}
```

---

## Indexes Required

For optimal performance, create these Firestore indexes:

1. **Collection:** `chats`
   - Fields: `members` (Array), `timestamp` (Descending)
   - Query: `where('members', 'array-contains', userId).orderBy('timestamp', 'desc')`

2. **Collection:** `chats/{chatId}/messages`
   - Fields: `timestamp` (Ascending)
   - Query: `orderBy('timestamp', 'asc')`

---

## UI Features

### ChatListScreen:
- Header with "Messages" title
- Chat items with:
  - Profile photo (or placeholder)
  - User name
  - Last message preview
  - Timestamp
- Empty state when no chats
- Real-time updates

### ChatScreen:
- Header with:
  - Back button
  - Other user's photo and name
- Messages list:
  - My messages (right, red)
  - Other messages (left, white)
  - Avatars for other user
  - Timestamps
- Input area:
  - Emoji button
  - Text input (multiline)
  - Send button
- Emoji picker modal

---

## Error Handling

- Loading states during fetch
- Error messages for failed operations
- Empty states for no chats/messages
- Disabled send button when message is empty

---

## Performance Considerations

1. **Message Pagination**: Currently loads all messages (can be optimized with pagination)
2. **Chat List**: Real-time listener updates entire list (efficient for small number of chats)
3. **Profile Loading**: User profiles loaded on-demand for each chat
4. **Auto-scroll**: Smooth scrolling to latest message

---

## Future Enhancements

1. **Message Pagination**: Load messages in batches (50 at a time)
2. **Read Receipts**: Show when messages are read
3. **Typing Indicators**: Show when other user is typing
4. **Image Messages**: Support for sending images
5. **Voice Messages**: Support for voice messages
6. **Message Search**: Search within conversations
7. **Message Reactions**: React to messages with emojis
8. **Message Forwarding**: Forward messages to other chats
9. **Group Chats**: Support for group conversations
10. **Push Notifications**: Notify users of new messages

---

## Testing

### Test Cases:
1. ✅ Create new chat between two users
2. ✅ Send text message
3. ✅ Send emoji message
4. ✅ Real-time message updates
5. ✅ Chat list updates
6. ✅ Message display (my vs other)
7. ✅ Auto-scroll to latest message
8. ✅ Keyboard handling
9. ✅ Empty states
10. ✅ Error handling

---

## Notes

- Chat IDs are generated deterministically (same users = same chat ID)
- Messages are stored in subcollection for better organization
- Real-time listeners automatically clean up on component unmount
- Emoji picker uses common emojis (can be extended)
- Native emoji keyboard is also supported
- Messages support up to 1000 characters

---

## Integration with Matches

To start a chat from MatchesScreen:

```typescript
import { createOrGetChat } from '../utils/firebase/chatService';

const handleStartChat = async (matchUserId: string) => {
  try {
    const chatId = await createOrGetChat(matchUserId);
    navigation.navigate('ChatScreen', { chatId, otherUserId: matchUserId });
  } catch (error) {
    console.error('Error starting chat:', error);
  }
};
```

The chat system is fully functional and ready to use! 🎉

