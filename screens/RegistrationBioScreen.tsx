import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  RegistrationBioScreen: undefined;
  RegistrationFinalReviewScreen: {
    profileData?: {
      bio?: string;
      hobbies?: string[];
      traits?: string[];
    };
  };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'RegistrationBioScreen'>;

const HOBBIES_OPTIONS = [
  'Reading',
  'Music',
  'Movies',
  'Travel',
  'Cooking',
  'Fitness',
  'Yoga',
  'Gardening',
  'Photography',
  'Technology',
];

const PERSONALITY_TRAITS = [
  'Calm',
  'Caring',
  'Ambitious',
  'Friendly',
  'Honest',
  'Creative',
  'Practical',
  'Emotional',
  'Adventurous',
  'Reserved',
  'Funny',
  'Confident',
];

export default function RegistrationBioScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [bio, setBio] = useState('');
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [personalityTraits, setPersonalityTraits] = useState<string[]>([]);

  const MIN_BIO_LENGTH = 20;

  const toggleHobby = (hobby: string) => {
    setHobbies((prev) =>
      prev.includes(hobby) ? prev.filter((h) => h !== hobby) : [...prev, hobby]
    );
  };

  const togglePersonalityTrait = (trait: string) => {
    setPersonalityTraits((prev) =>
      prev.includes(trait) ? prev.filter((t) => t !== trait) : [...prev, trait]
    );
  };

  const handleContinue = () => {
    if (!bio || bio.trim().length < MIN_BIO_LENGTH) {
      Alert.alert(
        'Please complete all fields / దయచేసి అన్ని వివరాలు పూరించండి',
        'Bio must be at least 20 characters / బయో కనీసం 20 అక్షరాలుగా ఉండాలి'
      );
      return;
    }

    if (hobbies.length === 0) {
      Alert.alert(
        'Please complete all fields / దయచేసి అన్ని వివరాలు పూరించండి',
        'Please select at least one hobby / దయచేసి కనీసం ఒక హాబీని ఎంచుకోండి'
      );
      return;
    }

    if (personalityTraits.length === 0) {
      Alert.alert(
        'Please complete all fields / దయచేసి అన్ని వివరాలు పూరించండి',
        'Please select at least one personality trait / దయచేసి కనీసం ఒక వ్యక్తిత్వ లక్షణాన్ని ఎంచుకోండి'
      );
      return;
    }

    if (navigation.navigate) {
      (navigation as any).navigate('RegistrationFinalReviewScreen', {
        profileData: {
          bio,
          hobbies,
          traits: personalityTraits,
        },
      });
    }
  };

  const handleSkip = () => {
    if (navigation.navigate) {
      (navigation as any).navigate('RegistrationFinalReviewScreen');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Your Bio & Personality</Text>
          <Text style={styles.headerSubtitle}>Tell us more about yourself</Text>
        </View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* Bio Section */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Bio / బయో</Text>
            <TextInput
              style={styles.bioInput}
              placeholder="Write about yourself… / మీ గురించి రాయండి…"
              placeholderTextColor="#999"
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Hobbies Section */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Your Hobbies / మీ హాబీలు</Text>
            <View style={styles.chipsContainer}>
              {HOBBIES_OPTIONS.map((hobby) => (
                <TouchableOpacity
                  key={hobby}
                  style={[
                    styles.chip,
                    styles.hobbyChip,
                    hobbies.includes(hobby) && styles.hobbyChipSelected,
                  ]}
                  onPress={() => toggleHobby(hobby)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      hobbies.includes(hobby) && styles.chipTextSelected,
                    ]}
                  >
                    {hobby}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Personality Section */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Your Personality Traits</Text>
            <View style={styles.chipsContainer}>
              {PERSONALITY_TRAITS.map((trait) => (
                <TouchableOpacity
                  key={trait}
                  style={[
                    styles.chip,
                    styles.personalityChip,
                    personalityTraits.includes(trait) && styles.personalityChipSelected,
                  ]}
                  onPress={() => togglePersonalityTrait(trait)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      personalityTraits.includes(trait) && styles.personalityChipTextSelected,
                    ]}
                  >
                    {trait}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>

          {/* Skip Link */}
          <TouchableOpacity onPress={handleSkip} style={styles.skipContainer}>
            <Text style={styles.skipText}>Skip</Text>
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
  fieldContainer: {
    marginBottom: 24,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B73',
    marginBottom: 8,
  },
  bioInput: {
    height: 140,
    borderWidth: 1,
    borderColor: '#EDEDED',
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 15,
    color: '#222222',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
    textAlignVertical: 'top',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginHorizontal: -6,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    marginHorizontal: 6,
  },
  hobbyChip: {
    backgroundColor: '#EEEEEE',
  },
  hobbyChipSelected: {
    backgroundColor: '#003B73',
  },
  personalityChip: {
    backgroundColor: '#EEEEEE',
  },
  personalityChipSelected: {
    backgroundColor: '#00A676',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  personalityChipTextSelected: {
    color: '#FFFFFF',
  },
  continueButton: {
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
  continueButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  skipContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  skipText: {
    fontSize: 14,
    color: '#003B73',
    fontWeight: '600',
    textAlign: 'center',
  },
});
