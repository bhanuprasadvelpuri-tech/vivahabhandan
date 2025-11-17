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
  RefreshControl,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getMatches, MatchProfile } from '../utils/firebase/matchmaking';
import { canPerformPremiumAction, isPremiumActive } from '../utils/firebase/premiumService';
import { auth } from '../firebaseConfig';
import PremiumBadge from '../components/PremiumBadge';
import MatchCard from './components/MatchCard';

type RootStackParamList = {
  MatchesScreen: undefined;
  HomeScreen: undefined;
  ProfileDetailsScreen: { userId: string };
  ChatScreen: { chatId: string; otherUserId: string };
  ChatListScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'MatchesScreen'>;

export default function MatchesScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPremium, setIsPremium] = useState(false);

  const fetchMatches = React.useCallback(async () => {
    try {
      setError(null);
      const results = await getMatches();
      setMatches(results);
    } catch (err: any) {
      console.error('Error fetching matches:', err);
      setError(err.message || 'Failed to load matches');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMatches();
    checkPremiumStatus();
  }, [fetchMatches, checkPremiumStatus]);

  // Refresh premium status when screen comes into focus (after payment)
  useFocusEffect(
    React.useCallback(() => {
      checkPremiumStatus();
    }, [checkPremiumStatus])
  );

  const checkPremiumStatus = async () => {
    const user = auth.currentUser;
    if (user) {
      const premium = await isPremiumActive(user.uid);
      setIsPremium(premium);
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchMatches();
  }, [fetchMatches]);

  const handleMatchPress = useCallback(async (match: MatchProfile) => {
    // Check if user can view contact (premium feature)
    const canView = await canPerformPremiumAction('view_contact');
    
    if (!canView && !isPremium) {
      // Show premium upgrade prompt
      Alert.alert(
        'Premium Feature',
        'Viewing contact details is a premium feature. Upgrade to Silver or Gold plan to unlock this feature.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'View Plans',
            onPress: () => {
              // Navigate to premium plans screen
              // navigation.navigate('PremiumPlansScreen');
            },
          },
        ]
      );
      return;
    }

    // Navigate to profile details screen
    if (match.uid) {
      navigation.navigate('ProfileDetailsScreen', { userId: match.uid });
    }
  }, [isPremium, navigation]);

  const getLocationLabel = useCallback((match: MatchProfile): string => {
    const location = match.location;
    if (location?.district && location?.state) {
      return `${location.district}, ${location.state}`;
    } else if (location?.state) {
      return location.state;
    }
    return 'Location not specified';
  }, []);

  const getMatchScoreLabel = useCallback((score?: number): string => {
    if (score === 3) return 'Same District';
    if (score === 2) return 'Same State';
    return 'Other Location';
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D7263D" />
          <Text style={styles.loadingText}>Finding your matches...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.headerTitle}>Your Matches</Text>
            <Text style={styles.headerSubtitle}>
              {matches.length > 0 ? `${matches.length} matches found` : 'No matches found'}
            </Text>
          </View>
          {isPremium && (
            <PremiumBadge plan="gold" size="small" />
          )}
        </View>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchMatches}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={matches}
        keyExtractor={(item) => item.uid || `match-${item.name}`}
        renderItem={({ item: match }) => (
          <MatchCard
            match={match}
            onPress={handleMatchPress}
            getLocationLabel={getLocationLabel}
            getMatchScoreLabel={getMatchScoreLabel}
          />
        )}
        contentContainerStyle={matches.length === 0 ? styles.emptyContainer : styles.scrollContent}
        ListEmptyComponent={
          !loading && !error ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No matches found</Text>
              <Text style={styles.emptySubtext}>
                Try updating your preferences to see more matches
              </Text>
            </View>
          ) : null
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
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
  header: {
    backgroundColor: '#D7263D',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#D7263D',
    marginBottom: 12,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#D7263D',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    minHeight: 400,
  },
  matchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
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
    position: 'relative',
    marginRight: 16,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EDEDED',
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#D7263D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  matchScoreBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#F9D423',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  matchScoreText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#000000',
  },
  matchInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  matchName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 4,
  },
  matchDetails: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  matchDetail: {
    fontSize: 14,
    color: '#666',
  },
  matchLocation: {
    fontSize: 14,
    color: '#D7263D',
    fontWeight: '600',
    marginBottom: 8,
  },
  matchBio: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
});

