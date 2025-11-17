import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import { completeRegistration } from '../utils/firebase/registration';
import type { RegistrationData } from '../utils/firebase/registration';

type RootStackParamList = {
  RegistrationFinalReviewScreen: {
    profileData?: ExtendedRegistrationData;
  };
  RegistrationBasicInfoScreen: undefined;
  RegistrationLocationScreen: undefined;
  RegistrationPhotoUploadScreen: undefined;
  RegistrationBioScreen: undefined;
  HomeScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'RegistrationFinalReviewScreen'
>;

interface ExtendedRegistrationData extends RegistrationData {
  // From P1 (RegistrationBasicInfoScreen)
  fullName?: string;
  gender?: string;
  dateOfBirth?: string;
  maritalStatus?: string;
  height?: string;

  // From P2 (RegistrationLocationScreen)
  state?: string;
  district?: string;
  city?: string;
  ageMin?: number;
  ageMax?: number;
  preferredCaste?: string;
  preferredMaritalStatus?: string[];
  radius?: number;

  // From P3 (RegistrationPhotoUploadScreen)
  photos?: Array<{ uri: string; id: string } | null>;

  // From P4 (RegistrationPreferencesScreen)
  preferredReligion?: string;
  preferredCasteSub?: string;
  preferredEducation?: string;
  preferredJobType?: string;
  minimumSalary?: string;
  lifestyleChoices?: {
    diet?: string;
    alcohol?: string;
    smoking?: string;
  };

  // From P5 (RegistrationBioScreen)
  bio?: string;
  hobbies?: string[];
  personalityTraits?: string[];
}

export default function RegistrationFinalReviewScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get data from route params or use empty defaults
  const profileData: ExtendedRegistrationData =
    (route.params as any)?.profileData || {};

  const handleEdit = (screenName: keyof RootStackParamList) => {
    if (navigation.navigate) {
      (navigation as any).navigate(screenName);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to submit your profile');
      return;
    }

    // Validate required fields
    if (!profileData.fullName || !profileData.gender || !profileData.dateOfBirth) {
      Alert.alert('Validation Error', 'Please complete all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare data for completeRegistration
      const registrationData: RegistrationData = {
        fullName: profileData.fullName || '',
        gender: profileData.gender || '',
        dateOfBirth: profileData.dateOfBirth || '',
        motherTongue: '', // Not collected in new flow
        religion: profileData.preferredReligion || '',
        caste: profileData.preferredCasteSub || '',
        height: profileData.height || '',
        maritalStatus: profileData.maritalStatus || '',
        state: profileData.state || '',
        district: profileData.district || '',
        city: profileData.city || '',
        ageMin: profileData.ageMin || 18,
        ageMax: profileData.ageMax || 45,
        preferredCaste: profileData.preferredCaste || '',
        preferredMaritalStatus: profileData.preferredMaritalStatus || [],
        radius: profileData.radius || 50,
        photos:
          profileData.photos
            ?.filter((p) => p !== null)
            .map((p) => (p as { uri: string }).uri) || [],
        bio: profileData.bio || '',
      };

      await completeRegistration(user, registrationData);
      Alert.alert('Success', 'Your profile has been submitted successfully!', [
        {
          text: 'OK',
          onPress: () => {
            if (navigation.navigate) {
              (navigation as any).navigate('HomeScreen');
            }
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const uploadedPhotos = profileData.photos?.filter((p) => p !== null) || [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Review Your Profile</Text>
          <Text style={styles.headerSubtitle}>Check your details before submitting</Text>
        </View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* Profile Summary Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Profile Summary</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Full Name:</Text>
              <Text style={styles.infoValue}>{profileData.fullName || 'Not provided'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Gender:</Text>
              <Text style={styles.infoValue}>{profileData.gender || 'Not provided'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Date of Birth:</Text>
              <Text style={styles.infoValue}>{profileData.dateOfBirth || 'Not provided'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Marital Status:</Text>
              <Text style={styles.infoValue}>{profileData.maritalStatus || 'Not provided'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Height:</Text>
              <Text style={styles.infoValue}>
                {profileData.height ? `${profileData.height} cm` : 'Not provided'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.editLink}
              onPress={() => handleEdit('RegistrationBasicInfoScreen')}
            >
              <Text style={styles.editLinkText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Location Summary Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Location & Preferences</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>State:</Text>
              <Text style={styles.infoValue}>{profileData.state || 'Not provided'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>District:</Text>
              <Text style={styles.infoValue}>{profileData.district || 'Not provided'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>City/Village:</Text>
              <Text style={styles.infoValue}>{profileData.city || 'Not provided'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Age Range:</Text>
              <Text style={styles.infoValue}>
                {profileData.ageMin && profileData.ageMax
                  ? `${profileData.ageMin} - ${profileData.ageMax} years`
                  : 'Not provided'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Caste Preference:</Text>
              <Text style={styles.infoValue}>
                {profileData.preferredCaste || 'Not provided'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Marital Status Preference:</Text>
              <Text style={styles.infoValue}>
                {profileData.preferredMaritalStatus?.join(', ') || 'Not provided'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Distance Radius:</Text>
              <Text style={styles.infoValue}>
                {profileData.radius ? `${profileData.radius} km` : 'Not provided'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.editLink}
              onPress={() => handleEdit('RegistrationLocationScreen')}
            >
              <Text style={styles.editLinkText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Photo Preview Section */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Photos</Text>
            {uploadedPhotos.length > 0 ? (
              <View style={styles.photosGrid}>
                {uploadedPhotos.map((photo, index) => {
                  const photoUri = (photo as { uri: string }).uri;
                  return (
                    <View key={photoUri || `photo-${index}`} style={styles.photoSlot}>
                      <Image
                        source={{ uri: photoUri }}
                        style={styles.photoImage}
                      />
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.noPhotosText}>No photos uploaded</Text>
            )}
            <TouchableOpacity
              style={styles.editLink}
              onPress={() => handleEdit('RegistrationPhotoUploadScreen')}
            >
              <Text style={styles.editLinkText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Preferences Summary Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Preferences</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Religion:</Text>
              <Text style={styles.infoValue}>
                {profileData.preferredReligion || 'Not provided'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Caste/Sub-caste:</Text>
              <Text style={styles.infoValue}>
                {profileData.preferredCasteSub || 'Not provided'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Education:</Text>
              <Text style={styles.infoValue}>
                {profileData.preferredEducation || 'Not provided'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Job Type:</Text>
              <Text style={styles.infoValue}>
                {profileData.preferredJobType || 'Not provided'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Minimum Salary:</Text>
              <Text style={styles.infoValue}>
                {profileData.minimumSalary || 'Not provided'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Lifestyle:</Text>
              <Text style={styles.infoValue}>
                {profileData.lifestyleChoices
                  ? `Diet: ${profileData.lifestyleChoices.diet || 'N/A'}, Alcohol: ${
                      profileData.lifestyleChoices.alcohol || 'N/A'
                    }, Smoking: ${profileData.lifestyleChoices.smoking || 'N/A'}`
                  : 'Not provided'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.editLink}
              onPress={() => handleEdit('RegistrationPreferencesScreen')}
            >
              <Text style={styles.editLinkText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Bio & Hobbies & Personality Summary */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Bio & Interests</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Bio:</Text>
              <Text style={styles.infoValue}>
                {profileData.bio || 'Not provided'}
              </Text>
            </View>
            {profileData.hobbies && profileData.hobbies.length > 0 && (
              <View style={styles.chipsContainer}>
                <Text style={styles.infoLabel}>Hobbies:</Text>
                <View style={styles.chipsRow}>
                  {profileData.hobbies.map((hobby) => (
                    <View key={hobby} style={styles.chip}>
                      <Text style={styles.chipText}>{hobby}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
            {profileData.personalityTraits && profileData.personalityTraits.length > 0 && (
              <View style={styles.chipsContainer}>
                <Text style={styles.infoLabel}>Personality:</Text>
                <View style={styles.chipsRow}>
                  {profileData.personalityTraits.map((trait) => (
                    <View key={trait} style={styles.chip}>
                      <Text style={styles.chipText}>{trait}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
            <TouchableOpacity
              style={styles.editLink}
              onPress={() => handleEdit('RegistrationBioScreen')}
            >
              <Text style={styles.editLinkText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Profile</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    paddingBottom: 40,
  },
  header: {
    width: '100%',
    height: 140,
    backgroundColor: '#F9D423',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#003B73',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#003B73',
    opacity: 0.8,
    textAlign: 'center',
  },
  formContainer: {
    flex: 1,
    padding: 20,
    paddingTop: 30,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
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
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    width: 140,
  },
  infoValue: {
    fontSize: 14,
    color: '#222222',
    flex: 1,
  },
  editLink: {
    marginTop: 8,
    alignSelf: 'flex-end',
  },
  editLinkText: {
    fontSize: 14,
    color: '#003B73',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginHorizontal: -6,
  },
  photoSlot: {
    width: 100,
    height: 100,
    borderRadius: 12,
    marginBottom: 12,
    marginHorizontal: 6,
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  noPhotosText: {
    fontSize: 14,
    color: '#003B73',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  chipsContainer: {
    marginBottom: 12,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginHorizontal: -6,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#EEEEEE',
    marginRight: 8,
    marginBottom: 8,
    marginHorizontal: 6,
  },
  chipText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
  },
  submitButton: {
    height: 48,
    backgroundColor: '#00A676',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});

