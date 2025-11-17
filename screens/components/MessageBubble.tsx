import React, { memo } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Message } from '../../utils/firebase/chatService';
import { UserProfile } from '../../utils/firebase/firestore';

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
  showAvatar: boolean;
  otherUserProfile: UserProfile | null;
  formatMessageTime: (timestamp: Date) => string;
}

const MessageBubble = memo(({ message, isMine, showAvatar, otherUserProfile, formatMessageTime }: MessageBubbleProps) => {
  return (
    <View style={[styles.messageWrapper, isMine ? styles.myMessageWrapper : styles.otherMessageWrapper]}>
      {!isMine && showAvatar && (
        <View style={styles.avatarContainer}>
          {otherUserProfile?.photos && otherUserProfile.photos.length > 0 ? (
            <Image
              source={{ uri: otherUserProfile.photos[0] }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {otherUserProfile?.name?.charAt(0).toUpperCase() || '?'}
              </Text>
            </View>
          )}
        </View>
      )}
      <View style={[styles.messageBubble, isMine ? styles.myMessageBubble : styles.otherMessageBubble]}>
        <Text style={[styles.messageText, isMine ? styles.myMessageText : styles.otherMessageText]}>
          {message.text}
        </Text>
        <Text style={[styles.messageTime, isMine ? styles.myMessageTime : styles.otherMessageTime]}>
          {formatMessageTime(message.timestamp as Date)}
        </Text>
      </View>
    </View>
  );
});

MessageBubble.displayName = 'MessageBubble';

const styles = StyleSheet.create({
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-end',
  },
  myMessageWrapper: {
    justifyContent: 'flex-end',
  },
  otherMessageWrapper: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    marginRight: 8,
    marginBottom: 4,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EDEDED',
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D7263D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  messageBubble: {
    maxWidth: '75%',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  myMessageBubble: {
    backgroundColor: '#D7263D',
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 4,
  },
  myMessageText: {
    color: '#FFFFFF',
  },
  otherMessageText: {
    color: '#333',
  },
  messageTime: {
    fontSize: 11,
    alignSelf: 'flex-end',
  },
  myMessageTime: {
    color: '#FFFFFF',
    opacity: 0.8,
  },
  otherMessageTime: {
    color: '#666',
  },
});

export default MessageBubble;

