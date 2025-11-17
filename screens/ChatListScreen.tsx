import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { subscribeToUserChats, Chat } from '../utils/firebase/chatService';
import { getUserProfile, UserProfile } from '../utils/firebase/firestore';
import { auth } from '../firebaseConfig';
import ChatListItem from './components/ChatListItem';

type RootStackParamList = {
  ChatListScreen: undefined;
  ChatScreen: { chatId: string; otherUserId: string };
  HomeScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ChatListScreen'>;

export default function ChatListScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatProfiles, setChatProfiles] = useState<Record<string, UserProfile>>({});

  useEffect(() => {
    const unsubscribe = subscribeToUserChats((updatedChats) => {
      setChats(updatedChats);
      loadChatProfiles(updatedChats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadChatProfiles]);

  const loadChatProfiles = React.useCallback(async (chatList: Chat[]) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const profiles: Record<string, UserProfile> = {};

    // Load profiles in parallel for better performance
    const profilePromises = chatList.map(async (chat) => {
      const otherUserId = chat.members.find((id) => id !== currentUser.uid);
      if (otherUserId) {
        try {
          const profile = await getUserProfile(otherUserId);
          if (profile) {
            return { chatId: chat.chatId, profile };
          }
        } catch (error) {
          console.error('Error loading profile for chat:', error);
        }
      }
      return null;
    });

    const results = await Promise.all(profilePromises);
    results.forEach((result) => {
      if (result) {
        profiles[result.chatId] = result.profile;
      }
    });

    setChatProfiles(profiles);
  }, []);

  const handleChatPress = useCallback((chat: Chat) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const otherUserId = chat.members.find((id) => id !== currentUser.uid);
    if (otherUserId) {
      navigation.navigate('ChatScreen', { chatId: chat.chatId, otherUserId });
    }
  }, [navigation]);

  const formatTimestamp = useCallback((timestamp?: Date): string => {
    if (!timestamp) return '';
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return timestamp.toLocaleDateString();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D7263D" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
      </View>

      <FlatList
        data={chats}
        keyExtractor={(item) => item.chatId}
        renderItem={({ item: chat }) => {
          const profile = chatProfiles[chat.chatId];
          return (
            <ChatListItem
              chat={chat}
              profile={profile}
              onPress={handleChatPress}
              formatTimestamp={formatTimestamp}
            />
          );
        }}
        contentContainerStyle={chats.length === 0 ? styles.emptyContainer : styles.scrollContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No conversations yet</Text>
            <Text style={styles.emptySubtext}>Start chatting with your matches!</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        initialNumToRender={10}
        windowSize={10}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#D7263D',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    minHeight: 400,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  scrollContent: {
    padding: 16,
  },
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

