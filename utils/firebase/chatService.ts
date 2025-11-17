import {
  collection,
  doc,
  setDoc,
  getDoc,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { auth } from '../../firebaseConfig';

export interface Chat {
  chatId: string;
  members: string[];
  lastMessage?: string;
  timestamp?: Date | Timestamp;
  createdAt?: Date | Timestamp;
  updatedAt?: Date | Timestamp;
}

export interface Message {
  messageId?: string;
  senderId: string;
  text: string;
  timestamp: Date | Timestamp;
  read?: boolean;
}

/**
 * Generate a unique chat ID from two user IDs
 */
const generateChatId = (userId1: string, userId2: string): string => {
  return [userId1, userId2].sort().join('_');
};

/**
 * Create or get existing chat between two users
 */
export const createOrGetChat = async (otherUserId: string): Promise<string> => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    const chatId = generateChatId(currentUser.uid, otherUserId);
    const chatRef = doc(db, 'chats', chatId);

    // Check if chat already exists
    const chatDoc = await getDoc(chatRef);

    if (!chatDoc.exists()) {
      // Create new chat
      await setDoc(chatRef, {
        chatId,
        members: [currentUser.uid, otherUserId],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return chatId;
  } catch (error: any) {
    console.error('Error creating/getting chat:', error);
    throw new Error(error.message || 'Failed to create/get chat');
  }
};

/**
 * Send a message in a chat
 */
export const sendMessage = async (chatId: string, text: string): Promise<void> => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    if (!text.trim()) {
      throw new Error('Message cannot be empty');
    }

    // Add message to subcollection
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    await addDoc(messagesRef, {
      senderId: currentUser.uid,
      text: text.trim(),
      timestamp: serverTimestamp(),
      read: false,
    });

    // Update chat's lastMessage and timestamp
    const chatRef = doc(db, 'chats', chatId);
    await updateDoc(chatRef, {
      lastMessage: text.trim(),
      timestamp: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error('Error sending message:', error);
    throw new Error(error.message || 'Failed to send message');
  }
};

/**
 * Get all chats for current user
 */
export const getUserChats = async (): Promise<Chat[]> => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    const chatsRef = collection(db, 'chats');
    const q = query(chatsRef, where('members', 'array-contains', currentUser.uid), orderBy('timestamp', 'desc'));

    const querySnapshot = await getDocs(q);
    const chats: Chat[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      chats.push({
        chatId: doc.id,
        members: data.members || [],
        lastMessage: data.lastMessage || '',
        timestamp: data.timestamp?.toDate() || new Date(),
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
      });
    });

    return chats;
  } catch (error: any) {
    console.error('Error getting user chats:', error);
    throw new Error(error.message || 'Failed to get chats');
  }
};

/**
 * Get messages for a chat with real-time listener
 */
export const subscribeToMessages = (
  chatId: string,
  callback: (messages: Message[]) => void
): (() => void) => {
  try {
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const messages: Message[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          messages.push({
            messageId: doc.id,
            senderId: data.senderId,
            text: data.text,
            timestamp: data.timestamp?.toDate() || new Date(),
            read: data.read || false,
          });
        });
        callback(messages);
      },
      (error) => {
        console.error('Error listening to messages:', error);
      }
    );

    return unsubscribe;
  } catch (error: any) {
    console.error('Error subscribing to messages:', error);
    throw new Error(error.message || 'Failed to subscribe to messages');
  }
};

/**
 * Get messages for a chat (one-time fetch)
 */
export const getMessages = async (chatId: string, limitCount: number = 50): Promise<Message[]> => {
  try {
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'desc'), limit(limitCount));

    const querySnapshot = await getDocs(q);
    const messages: Message[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      messages.push({
        messageId: doc.id,
        senderId: data.senderId,
        text: data.text,
        timestamp: data.timestamp?.toDate() || new Date(),
        read: data.read || false,
      });
    });

    // Reverse to get chronological order
    return messages.reverse();
  } catch (error: any) {
    console.error('Error getting messages:', error);
    throw new Error(error.message || 'Failed to get messages');
  }
};

/**
 * Mark messages as read
 */
export const markMessagesAsRead = async (chatId: string, messageIds: string[]): Promise<void> => {
  try {
    const batch = messageIds.map(async (messageId) => {
      const messageRef = doc(db, 'chats', chatId, 'messages', messageId);
      await updateDoc(messageRef, { read: true });
    });

    await Promise.all(batch);
  } catch (error: any) {
    console.error('Error marking messages as read:', error);
    throw new Error(error.message || 'Failed to mark messages as read');
  }
};

/**
 * Get chat by ID
 */
export const getChat = async (chatId: string): Promise<Chat | null> => {
  try {
    const chatRef = doc(db, 'chats', chatId);
    const chatDoc = await getDoc(chatRef);

    if (chatDoc.exists()) {
      const data = chatDoc.data();
      return {
        chatId: chatDoc.id,
        members: data.members || [],
        lastMessage: data.lastMessage || '',
        timestamp: data.timestamp?.toDate() || new Date(),
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
      };
    }

    return null;
  } catch (error: any) {
    console.error('Error getting chat:', error);
    throw new Error(error.message || 'Failed to get chat');
  }
};

/**
 * Subscribe to user's chats (real-time)
 */
export const subscribeToUserChats = (callback: (chats: Chat[]) => void): (() => void) => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    const chatsRef = collection(db, 'chats');
    const q = query(chatsRef, where('members', 'array-contains', currentUser.uid), orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const chats: Chat[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          chats.push({
            chatId: doc.id,
            members: data.members || [],
            lastMessage: data.lastMessage || '',
            timestamp: data.timestamp?.toDate() || new Date(),
            createdAt: data.createdAt?.toDate(),
            updatedAt: data.updatedAt?.toDate(),
          });
        });
        callback(chats);
      },
      (error) => {
        console.error('Error listening to chats:', error);
      }
    );

    return unsubscribe;
  } catch (error: any) {
    console.error('Error subscribing to chats:', error);
    throw new Error(error.message || 'Failed to subscribe to chats');
  }
};

