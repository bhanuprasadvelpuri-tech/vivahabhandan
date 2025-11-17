import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { auth } from '../firebaseConfig';
import { getUserProfile, UserProfile } from '../utils/firebase/firestore';
import { calculateProfileCompletion } from '../utils/profileCompletion';
import { getVerificationRecord, VerificationRecord } from '../utils/firebase/verificationService';
import { getUserPlan, isPremiumActive } from '../utils/firebase/premiumService';
import CircularProgress from '../components/CircularProgress';
import PremiumBadge from '../components/PremiumBadge';

type RootStackParamList = {
  ProfileDetailsScreen: undefined;
  HomeScreen: undefined;
  RegistrationBasicInfoScreen: undefined;
  RegistrationLocationScreen: undefined;
  RegistrationPreferencesScreen: undefined;
  RegistrationPhotoUploadScreen: undefined;
  VerificationUploadScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ProfileDetailsScreen'>;

export default function ProfileDetailsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [completion, setCompletion] = useState(calculateProfileCompletion(null));
  const [verification, setVerification] = useState<VerificationRecord | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [userPlan, setUserPlan] = useState<{ plan: 'free' | 'silver' | 'gold' } | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Refresh profile when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchProfile();
    }, []) // eslint-disable-line react-hooks/exhaustive-deps
  );

  const fetchProfile = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const [userProfile, verificationRecord, plan] = await Promise.all([
          getUserProfile(user.uid),
          getVerificationRecord(user.uid).catch(() => null), // Don't fail if verification doesn't exist
          getUserPlan(user.uid),
        ]);
        setProfile(userProfile);
        setVerification(verificationRecord);
        setUserPlan(plan);
        
        const premiumActive = await isPremiumActive(user.uid);
        setIsPremium(premiumActive && plan?.plan !== 'free');
        
        if (userProfile) {
          // Merge verification status into profile for completion calculation
          const profileWithVerification = {
            ...userProfile,
            isVerified: verificationRecord?.adminStatus === 'approved',
            verificationStatus: verificationRecord?.adminStatus || 'pending',
          };
          setCompletion(calculateProfileCompletion(profileWithVerification));
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = () => {
    // Navigate to the first incomplete section
    if (!completion.breakdown.basicInfo.completed) {
      navigation.navigate('RegistrationBasicInfoScreen');
    } else if (!completion.breakdown.location.completed) {
      navigation.navigate('RegistrationLocationScreen');
    } else if (!completion.breakdown.preferences.completed) {
      navigation.navigate('RegistrationPreferencesScreen');
    } else if (!completion.breakdown.profilePhoto.completed) {
      navigation.navigate('RegistrationPhotoUploadScreen');
    } else if (!completion.breakdown.verification.completed) {
      navigation.navigate('VerificationUploadScreen');
    }
  };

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
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerRow}>
                  <View style={styles.headerTitleRow}>
                    <Text style={styles.headerTitle}>My Profile</Text>
                    {isPremium && userPlan && userPlan.plan !== 'free' && (
                      <PremiumBadge plan={userPlan.plan} size="small" />
                    )}
                  </View>
                  <View style={styles.badgesRow}>
                    {verification?.adminStatus === 'approved' && (
                      <View style={styles.verifiedBadge}>
                        <Text style={styles.verifiedBadgeText}>✓ Verified</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>

        {/* Profile Completion Card */}
        <View style={styles.completionCard}>
          <Text style={styles.completionTitle}>Profile Completion</Text>
          <View style={styles.progressContainer}>
            <CircularProgress
              percentage={completion.percentage}
              size={140}
              strokeWidth={14}
              backgroundColor="#E0E0E0"
              progressColor={completion.percentage >= 60 ? '#28a745' : '#D7263D'}
              textColor="#003B73"
            />
          </View>

          {/* Completion Breakdown */}
          <View style={styles.breakdownContainer}>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Basic Info</Text>
              <View
                style={[
                  styles.statusIndicator,
                  completion.breakdown.basicInfo.completed ? styles.statusComplete : styles.statusIncomplete,
                ]}
              />
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Location</Text>
              <View
                style={[
                  styles.statusIndicator,
                  completion.breakdown.location.completed ? styles.statusComplete : styles.statusIncomplete,
                ]}
              />
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Preferences</Text>
              <View
                style={[
                  styles.statusIndicator,
                  completion.breakdown.preferences.completed ? styles.statusComplete : styles.statusIncomplete,
                ]}
              />
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Profile Photo</Text>
              <View
                style={[
                  styles.statusIndicator,
                  completion.breakdown.profilePhoto.completed ? styles.statusComplete : styles.statusIncomplete,
                ]}
              />
            </View>
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Verification</Text>
              <View
                style={[
                  styles.statusIndicator,
                  completion.breakdown.verification.completed ? styles.statusComplete : styles.statusIncomplete,
                ]}
              />
            </View>
          </View>

          {/* Complete Profile Button */}
          {completion.percentage < 60 && (
            <TouchableOpacity style={styles.completeButton} onPress={handleCompleteProfile} activeOpacity={0.8}>
              <Text style={styles.completeButtonText}>Complete Profile</Text>
            </TouchableOpacity>
          )}

          {completion.percentage >= 60 && (
            <View style={styles.completeBadge}>
              <Text style={styles.completeBadgeText}>✓ Profile Complete</Text>
            </View>
          )}
        </View>

        {/* Profile Info Section */}
        {profile && (
          <View style={styles.profileInfoCard}>
            <Text style={styles.sectionTitle}>Profile Information</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name:</Text>
              <Text style={styles.infoValue}>{profile.name || 'Not set'}</Text>
            </View>
            {profile.age && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Age:</Text>
                <Text style={styles.infoValue}>{profile.age} years</Text>
              </View>
            )}
            {profile.gender && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Gender:</Text>
                <Text style={styles.infoValue}>{profile.gender}</Text>
              </View>
            )}
            {profile.location?.state && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Location:</Text>
                <Text style={styles.infoValue}>
                  {[profile.location.city, profile.location.district, profile.location.state]
                    .filter(Boolean)
                    .join(', ')}
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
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
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#D7263D',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verifiedBadge: {
    backgroundColor: '#28a745',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  verifiedBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  completionCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 16,
    padding: 20,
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
  completionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 20,
    textAlign: 'center',
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  breakdownContainer: {
    marginBottom: 20,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  breakdownLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  statusIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
  },
  statusComplete: {
    backgroundColor: '#28a745',
    borderColor: '#28a745',
  },
  statusIncomplete: {
    backgroundColor: 'transparent',
    borderColor: '#E0E0E0',
  },
  completeButton: {
    backgroundColor: '#D7263D',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#D7263D',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  completeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  completeBadge: {
    backgroundColor: '#28a745',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  completeBadgeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  profileInfoCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    width: 100,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
});

