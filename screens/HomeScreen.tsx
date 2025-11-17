import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  HomeScreen: undefined;
  ProfileDetailsScreen: undefined;
  MatchesScreen: undefined;
  TopPicksScreen: undefined;
  ProfileViewersScreen: undefined;
  ChatScreen: { chatId: string; otherUserId: string };
  ChatListScreen: undefined;
  RegistrationPhotoUploadScreen: undefined;
  RegistrationPreferencesScreen: undefined;
  RegistrationBioScreen: undefined;
  VerificationPendingScreen: undefined;
  PremiumPlansScreen: undefined;
  ActivityInsightsScreen: undefined;
  MyInterestsScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'HomeScreen'>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [activeTab, setActiveTab] = useState<'Home' | 'Matches' | 'Premium' | 'Profile'>('Home');
  
  // Set to false when user completes registration
  const [isFullyVerified, setIsFullyVerified] = useState(false);

  const handleNavigate = React.useCallback((screenName: keyof RootStackParamList) => {
    navigation.navigate(screenName as any);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Vivahabhandan</Text>
              <Text style={styles.headerSubtitle}>Welcome to your Dashboard</Text>
            </View>
            <TouchableOpacity
              style={styles.profileIcon}
              onPress={() => handleNavigate('ProfileDetailsScreen')}
              activeOpacity={0.7}
            >
              <View style={styles.profileIconCircle}>
                <Text style={styles.profileIconText}>👤</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content Container */}
        <View style={styles.contentContainer}>
          {/* Quick Action Cards */}
          <View style={styles.quickActionsContainer}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => handleNavigate('MatchesScreen')}
              activeOpacity={0.7}
            >
              <Text style={styles.quickActionIcon}>❤️</Text>
              <Text style={styles.quickActionTitle}>Daily Matches</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => handleNavigate('TopPicksScreen')}
              activeOpacity={0.7}
            >
              <Text style={styles.quickActionIcon}>⭐</Text>
              <Text style={styles.quickActionTitle}>Top Picks</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => handleNavigate('ProfileViewersScreen')}
              activeOpacity={0.7}
            >
              <Text style={styles.quickActionIcon}>👀</Text>
              <Text style={styles.quickActionTitle}>Who Viewed You</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => handleNavigate('ChatListScreen')}
              activeOpacity={0.7}
            >
              <Text style={styles.quickActionIcon}>💬</Text>
              <Text style={styles.quickActionTitle}>Messages</Text>
            </TouchableOpacity>
          </View>

          {/* Continue Your Registration Section */}
          {!isFullyVerified && (
            <View style={styles.registrationCard}>
              <Text style={styles.registrationTitle}>Continue Your Registration</Text>
              <View style={styles.registrationSteps}>
                <TouchableOpacity
                  style={styles.registrationStep}
                  onPress={() => handleNavigate('RegistrationPhotoUploadScreen')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stepIcon}>📷</Text>
                  <Text style={styles.stepText}>Upload Photos</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.registrationStep}
                  onPress={() => handleNavigate('RegistrationPreferencesScreen')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stepIcon}>⚙️</Text>
                  <Text style={styles.stepText}>Preferences</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.registrationStep}
                  onPress={() => handleNavigate('RegistrationBioScreen')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stepIcon}>✍️</Text>
                  <Text style={styles.stepText}>Bio & Personality</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.registrationStep}
                  onPress={() => handleNavigate('VerificationPendingScreen')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.stepIcon}>✅</Text>
                  <Text style={styles.stepText}>Verification Pending</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Premium Banner */}
          <TouchableOpacity
            style={styles.premiumBanner}
            onPress={() => handleNavigate('PremiumPlansScreen')}
            activeOpacity={0.8}
          >
            <View style={styles.premiumBannerContent}>
              <Text style={styles.premiumBannerTitle}>✨ Unlock Premium Features</Text>
              <Text style={styles.premiumBannerSubtitle}>
                Get unlimited matches and priority support
              </Text>
              <View style={styles.premiumButton}>
                <Text style={styles.premiumButtonText}>View Premium Plans</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Feature Cards */}
          <View style={styles.featureCardsContainer}>
            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => handleNavigate('ActivityInsightsScreen')}
              activeOpacity={0.7}
            >
              <Text style={styles.featureCardIcon}>📊</Text>
              <Text style={styles.featureCardTitle}>Activity Insights</Text>
              <Text style={styles.featureCardSubtitle}>View your profile activity</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.featureCard}
              onPress={() => handleNavigate('MyInterestsScreen')}
              activeOpacity={0.7}
            >
              <Text style={styles.featureCardIcon}>🎯</Text>
              <Text style={styles.featureCardTitle}>Your Interests</Text>
              <Text style={styles.featureCardSubtitle}>Manage your preferences</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Footer Navigation */}
      <View style={styles.footerNav}>
        <TouchableOpacity
          style={styles.footerNavItem}
          onPress={() => setActiveTab('Home')}
          activeOpacity={0.7}
        >
          <Text style={styles.footerNavIcon}>🏠</Text>
          <Text
            style={[
              styles.footerNavText,
              activeTab === 'Home' && styles.footerNavTextActive,
            ]}
          >
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerNavItem}
          onPress={() => {
            setActiveTab('Matches');
            handleNavigate('MatchesScreen');
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.footerNavIcon}>❤️</Text>
          <Text
            style={[
              styles.footerNavText,
              activeTab === 'Matches' && styles.footerNavTextActive,
            ]}
          >
            Matches
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerNavItem}
          onPress={() => {
            setActiveTab('Premium');
            handleNavigate('TestPayment');
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.footerNavIcon}>⭐</Text>
          <Text
            style={[
              styles.footerNavText,
              activeTab === 'Premium' && styles.footerNavTextActive,
            ]}
          >
            Premium
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerNavItem}
          onPress={() => {
            setActiveTab('Profile');
            handleNavigate('ProfileDetailsScreen');
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.footerNavIcon}>👤</Text>
          <Text
            style={[
              styles.footerNavText,
              activeTab === 'Profile' && styles.footerNavTextActive,
            ]}
          >
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  header: {
    width: '100%',
    height: 160,
    backgroundColor: '#F9D423',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#003B73',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#003B73',
    opacity: 0.8,
  },
  profileIcon: {
    marginLeft: 16,
  },
  profileIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  profileIconText: {
    fontSize: 24,
  },
  contentContainer: {
    padding: 16,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    marginHorizontal: -8,
  },
  quickActionCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    marginHorizontal: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  quickActionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B73',
    textAlign: 'center',
  },
  registrationCard: {
    backgroundColor: '#F9D423',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  registrationTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 12,
  },
  registrationSteps: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  registrationStep: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 8,
    marginHorizontal: 6,
  },
  stepIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  stepText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#003B73',
    textAlign: 'center',
  },
  premiumBanner: {
    backgroundColor: '#003B73',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  premiumBannerContent: {
    alignItems: 'center',
  },
  premiumBannerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F9D423',
    marginBottom: 8,
    textAlign: 'center',
  },
  premiumBannerSubtitle: {
    fontSize: 14,
    color: '#F9D423',
    opacity: 0.9,
    marginBottom: 16,
    textAlign: 'center',
  },
  premiumButton: {
    backgroundColor: '#F9D423',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  premiumButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003B73',
  },
  featureCardsContainer: {
    marginBottom: 16,
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  featureCardIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  featureCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 4,
  },
  featureCardSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  footerNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingBottom: Platform.OS === 'ios' ? 10 : 0,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  footerNavItem: {
    alignItems: 'center',
    flex: 1,
  },
  footerNavIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  footerNavText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  footerNavTextActive: {
    color: '#003B73',
    fontWeight: '700',
  },
});

