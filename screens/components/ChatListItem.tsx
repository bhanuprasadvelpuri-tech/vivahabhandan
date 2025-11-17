import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { Chat } from '../../utils/firebase/chatService';
import { UserProfile } from '../../utils/firebase/firestore';

interface ChatListItemProps {
  chat: Chat;
  profile: UserProfile | undefined;
  onPress: (chat: Chat) => void;
  formatTimestamp: (timestamp?: Date) => string;
}

const ChatListItem = memo(({ chat, profile, onPress, formatTimestamp }: ChatListItemProps) => {
  return (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => onPress(chat)}
      activeOpacity={0.7}
    >
      {/* Profile Photo */}
      <View style={styles.photoContainer}>
        {profile?.photos && profile.photos.length > 0 ? (
          <Image
            source={{ uri: profile.photos[0] }}
            style={styles.profilePhoto}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>
              {profile?.name?.charAt(0).toUpperCase() || '?'}
            </Text>
          </View>
        )}
      </View>

      {/* Chat Info */}
      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <Text style={styles.chatName}>{profile?.name || 'Unknown User'}</Text>
          {chat.timestamp && (
            <Text style={styles.chatTime}>{formatTimestamp(chat.timestamp as Date)}</Text>
          )}
        </View>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {chat.lastMessage || 'No messages yet'}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

ChatListItem.displayName = 'ChatListItem';

const styles = StyleSheet.create({
  chatItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: 'row',
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  photoContainer: {
    marginRight: 12,
  },
  profilePhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EDEDED',
  },
  photoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#D7263D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  chatInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003B73',
    flex: 1,
  },
  chatTime: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
  },
});

export default ChatListItem;

