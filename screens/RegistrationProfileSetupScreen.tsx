import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  RegistrationProfileSetup: undefined;
  RegistrationLocationScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'RegistrationProfileSetup'>;

export default function RegistrationProfileSetupScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [additionalPhotos, setAdditionalPhotos] = useState<(string | null)[]>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [bio, setBio] = useState('');

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera roll permissions to upload photos');
        return false;
      }
    }
    return true;
  };

  const pickImage = async (isProfilePhoto: boolean, index?: number) => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: isProfilePhoto ? [1, 1] : [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      if (isProfilePhoto) {
        setProfilePhoto(result.assets[0].uri);
      } else if (index !== undefined) {
        const newPhotos = [...additionalPhotos];
        newPhotos[index] = result.assets[0].uri;
        setAdditionalPhotos(newPhotos);
      }
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = [...additionalPhotos];
    newPhotos[index] = null;
    setAdditionalPhotos(newPhotos);
  };

  const handleContinue = () => {
    if (!profilePhoto) {
      Alert.alert('Required', 'Please upload at least one profile photo');
      return;
    }
    if (navigation.navigate) {
      (navigation as any).navigate('RegistrationLocationScreen');
    }
  };

  const handleSkip = () => {
    if (navigation.navigate) {
      (navigation as any).navigate('RegistrationLocationScreen');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile Setup</Text>
          <Text style={styles.headerSubtitle}>Add photos & introduce yourself</Text>
        </View>

        {/* White Floating Card */}
        <View style={styles.card}>
          {/* Main Profile Photo */}
          <View style={styles.profilePhotoSection}>
            <TouchableOpacity
              style={styles.profilePhotoContainer}
              onPress={() => pickImage(true)}
              activeOpacity={0.8}
            >
              {profilePhoto ? (
                <Image source={{ uri: profilePhoto }} style={styles.profilePhoto} />
              ) : (
                <View style={styles.uploadIconContainer}>
                  <Text style={styles.uploadIcon}>📷</Text>
                  <Text style={styles.uploadIconText}>+</Text>
                </View>
              )}
            </TouchableOpacity>
            <Text style={styles.profilePhotoLabel}>
              Upload Profile Photo (అవసరం)
            </Text>
          </View>

          {/* Additional Photos Grid */}
          <View style={styles.additionalPhotosSection}>
            <Text style={styles.sectionLabel}>Additional Photos</Text>
            <View style={styles.photosGrid}>
              {additionalPhotos.map((photo, index) => (
                <TouchableOpacity
                  key={photo || `additional-photo-${index}`}
                  style={styles.photoBox}
                  onPress={() => pickImage(false, index)}
                  activeOpacity={0.8}
                >
                  {photo ? (
                    <View style={styles.photoPreviewContainer}>
                      <Image source={{ uri: photo }} style={styles.photoPreview} />
                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={(e) => {
                          e.stopPropagation();
                          removePhoto(index);
                        }}
                      >
                        <Text style={styles.removeButtonText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.photoPlaceholder}>
                      <Text style={styles.photoPlaceholderText}>+</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Bio Input Section */}
          <View style={styles.bioSection}>
            <Text style={styles.bioLabel}>
              About You (మీ గురించి కొద్దిగా చెప్పండి)
            </Text>
            <View style={styles.textAreaContainer}>
              <TextInput
                style={styles.textArea}
                placeholder="Write a short bio about yourself..."
                placeholderTextColor="#999"
                value={bio}
                onChangeText={(text) => {
                  if (text.length <= 250) {
                    setBio(text);
                  }
                }}
                multiline
                numberOfLines={5}
                maxLength={250}
              />
              <Text style={styles.charCounter}>{bio.length}/250</Text>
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
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#EDEDED',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    width: '100%',
    height: 160,
    backgroundColor: '#D7263D',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    marginTop: -40,
    marginHorizontal: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  profilePhotoSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  profilePhotoContainer: {
    width: 140,
    height: 140,
    borderRadius: 20,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#EDEDED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  profilePhoto: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  uploadIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  uploadIconText: {
    fontSize: 24,
    color: '#003B73',
    fontWeight: '700',
  },
  profilePhotoLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#003B73',
    textAlign: 'center',
  },
  additionalPhotosSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B73',
    marginBottom: 12,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  photoBox: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#EDEDED',
    marginBottom: 12,
    overflow: 'hidden',
  },
  photoPreviewContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#D7263D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 20,
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 32,
    color: '#003B73',
    fontWeight: '300',
  },
  bioSection: {
    marginBottom: 20,
  },
  bioLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 10,
  },
  textAreaContainer: {
    position: 'relative',
  },
  textArea: {
    height: 120,
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#EDEDED',
    fontSize: 14,
    color: '#222222',
    textAlignVertical: 'top',
    paddingBottom: 30,
  },
  charCounter: {
    position: 'absolute',
    bottom: 8,
    right: 12,
    fontSize: 12,
    color: '#999',
  },
  continueButton: {
    height: 54,
    backgroundColor: '#F9D423',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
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
    color: '#000000',
    letterSpacing: 0.5,
  },
  skipContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  skipText: {
    fontSize: 14,
    color: '#D7263D',
    fontWeight: '600',
    textAlign: 'center',
  },
});

