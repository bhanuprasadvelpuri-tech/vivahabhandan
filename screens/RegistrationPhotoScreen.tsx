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
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  RegistrationPhoto: undefined;
  HomeScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'RegistrationPhoto'>;

export default function RegistrationPhotoScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [photos, setPhotos] = useState<(string | null)[]>(Array(6).fill(null));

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

  const pickImage = async (index: number) => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const newPhotos = [...photos];
      newPhotos[index] = result.assets[0].uri;
      setPhotos(newPhotos);
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = [...photos];
    newPhotos[index] = null;
    setPhotos(newPhotos);
  };

  const handleContinue = () => {
    const uploadedPhotos = photos.filter((photo) => photo !== null);
    if (uploadedPhotos.length === 0) {
      Alert.alert('Required', 'Please upload at least one photo');
      return;
    }
    if (navigation.navigate) {
      (navigation as any).navigate('HomeScreen');
    }
  };

  const handleSkip = () => {
    if (navigation.navigate) {
      (navigation as any).navigate('HomeScreen');
    }
  };

  const uploadedCount = photos.filter((photo) => photo !== null).length;
  const canContinue = uploadedCount >= 1;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Your Photos</Text>
          <Text style={styles.headerSubtitle}>
            Upload your best photos — this helps match quality
          </Text>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Step 9 of 9</Text>
        </View>

        {/* Photo Upload Area */}
        <View style={styles.photoGridContainer}>
          <View style={styles.photoGrid}>
            {photos.map((photo, index) => (
              <View key={photo || `photo-box-${index}`} style={styles.photoBoxWrapper}>
                <TouchableOpacity
                  style={styles.photoBox}
                  onPress={() => pickImage(index)}
                  activeOpacity={0.8}
                >
                  {photo ? (
                    <View style={styles.photoPreviewContainer}>
                      <Image source={{ uri: photo }} style={styles.photoPreview} />
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={(e) => {
                          e.stopPropagation();
                          removePhoto(index);
                        }}
                      >
                        <Text style={styles.deleteButtonText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.photoPlaceholder}>
                      <Text style={styles.plusIcon}>+</Text>
                    </View>
                  )}
                </TouchableOpacity>
                <Text style={styles.photoLabel}>Add Photo</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Photo Rules Card */}
        <View style={styles.rulesCard}>
          <Text style={styles.rulesTitle}>Photo Guidelines</Text>
          <View style={styles.rulesList}>
            <View style={styles.ruleItem}>
              <Text style={styles.ruleBullet}>•</Text>
              <View style={styles.ruleContent}>
                <Text style={styles.ruleText}>Clear face must be visible</Text>
                <Text style={styles.ruleTextTelugu}>స్పష్టమైన ముఖం కనిపించాలి</Text>
              </View>
            </View>
            <View style={styles.ruleItem}>
              <Text style={styles.ruleBullet}>•</Text>
              <View style={styles.ruleContent}>
                <Text style={styles.ruleText}>No sunglasses or masks</Text>
                <Text style={styles.ruleTextTelugu}>సన్‌గ్లాసెస్ లేదా మాస్క్‌లు వద్దు</Text>
              </View>
            </View>
            <View style={styles.ruleItem}>
              <Text style={styles.ruleBullet}>•</Text>
              <View style={styles.ruleContent}>
                <Text style={styles.ruleText}>Good lighting recommended</Text>
                <Text style={styles.ruleTextTelugu}>మంచి లైటింగ్ సిఫార్సు చేయబడింది</Text>
              </View>
            </View>
            <View style={styles.ruleItem}>
              <Text style={styles.ruleBullet}>•</Text>
              <View style={styles.ruleContent}>
                <Text style={styles.ruleText}>Upload real photos only</Text>
                <Text style={styles.ruleTextTelugu}>నిజమైన ఫోటోలను మాత్రమే అప్‌లోడ్ చేయండి</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Continue Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.continueButton, !canContinue && styles.continueButtonDisabled]}
            onPress={handleContinue}
            disabled={!canContinue}
            activeOpacity={0.8}
          >
            <Text style={[styles.continueButtonText, !canContinue && styles.continueButtonTextDisabled]}>
              Finish Registration
            </Text>
          </TouchableOpacity>

          {/* Skip Option */}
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
    height: 150,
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
    paddingHorizontal: 20,
  },
  progressContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#003B73',
  },
  photoGridContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  photoBoxWrapper: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 20,
  },
  photoBox: {
    width: 110,
    height: 110,
    borderRadius: 10,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#F9D423',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusIcon: {
    fontSize: 40,
    color: '#D7263D',
    fontWeight: '300',
  },
  photoPreviewContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  deleteButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#D7263D',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 20,
  },
  photoLabel: {
    fontSize: 12,
    color: '#003B73',
    marginTop: 6,
    textAlign: 'center',
  },
  rulesCard: {
    backgroundColor: '#FFF7DD',
    borderRadius: 14,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 24,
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
  },
  rulesTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1976D2',
    marginBottom: 12,
  },
  rulesList: {
    gap: 10,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  ruleBullet: {
    fontSize: 16,
    color: '#1976D2',
    marginRight: 8,
    marginTop: 2,
  },
  ruleContent: {
    flex: 1,
  },
  ruleText: {
    fontSize: 14,
    color: '#222222',
    fontWeight: '600',
    marginBottom: 2,
  },
  ruleTextTelugu: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  continueButton: {
    width: '90%',
    backgroundColor: '#F9D423',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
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
  continueButtonDisabled: {
    backgroundColor: '#EDEDED',
    opacity: 0.6,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#003B73',
    letterSpacing: 0.5,
  },
  continueButtonTextDisabled: {
    color: '#999999',
  },
  skipContainer: {
    marginTop: 12,
  },
  skipText: {
    fontSize: 14,
    color: '#D7263D',
    fontWeight: '600',
    textAlign: 'center',
  },
});

