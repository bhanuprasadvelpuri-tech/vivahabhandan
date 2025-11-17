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
  ActionSheetIOS,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { submitVerification, DocumentType } from '../utils/firebase/verificationService';
import { auth } from '../firebaseConfig';

type RootStackParamList = {
  VerificationUploadScreen: undefined;
  VerificationPendingScreen: undefined;
  HomeScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'VerificationUploadScreen'
>;

type ImageItem = {
  uri: string;
} | null;

const DOCUMENT_TYPES: { label: string; value: DocumentType }[] = [
  { label: 'Aadhaar Card', value: 'aadhaar' },
  { label: 'Passport', value: 'passport' },
  { label: 'Driving License', value: 'driving_license' },
  { label: 'PAN Card', value: 'pan_card' },
  { label: 'Voter ID', value: 'voter_id' },
];

export default function VerificationUploadScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [documentType, setDocumentType] = useState<DocumentType>('aadhaar');
  const [showDocumentPicker, setShowDocumentPicker] = useState(false);
  const [frontImage, setFrontImage] = useState<ImageItem>(null);
  const [backImage, setBackImage] = useState<ImageItem>(null);
  const [selfie, setSelfie] = useState<ImageItem>(null);
  const [uploading, setUploading] = useState(false);

  const requestPermissions = async () => {
    const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();

    if (libraryStatus !== 'granted' || cameraStatus !== 'granted') {
      Alert.alert(
        'Permission Required',
        'We need access to your camera and photos to upload verification documents.'
      );
      return false;
    }
    return true;
  };

  const showImageSourceOptions = (onSelect: (source: 'camera' | 'gallery') => void) => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Camera', 'Photo Library'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            onSelect('camera');
          } else if (buttonIndex === 2) {
            onSelect('gallery');
          }
        }
      );
    } else {
      Alert.alert('Select Source', 'Choose an option', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Camera', onPress: () => onSelect('camera') },
        { text: 'Photo Library', onPress: () => onSelect('gallery') },
      ]);
    }
  };

  const pickImage = async (source: 'camera' | 'gallery') => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return null;

    try {
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      };

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        return { uri: result.assets[0].uri };
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
    return null;
  };

  const handleFrontImage = async () => {
    showImageSourceOptions(async (source) => {
      const image = await pickImage(source);
      if (image) {
        setFrontImage(image);
      }
    });
  };

  const handleBackImage = async () => {
    showImageSourceOptions(async (source) => {
      const image = await pickImage(source);
      if (image) {
        setBackImage(image);
      }
    });
  };

  const handleSelfie = async () => {
    showImageSourceOptions(async (source) => {
      const image = await pickImage(source);
      if (image) {
        setSelfie(image);
      }
    });
  };

  const handleDeleteFrontImage = () => {
    setFrontImage(null);
  };

  const handleDeleteBackImage = () => {
    setBackImage(null);
  };

  const handleDeleteSelfie = () => {
    setSelfie(null);
  };

  const handleSubmit = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert('Error', 'Please login to submit verification');
      return;
    }

    if (!frontImage || !selfie) {
      Alert.alert('Required Fields', 'Please upload front document and selfie photo');
      return;
    }

    // For documents that require back image (like Aadhaar), check if back image is uploaded
    if (documentType === 'aadhaar' && !backImage) {
      Alert.alert('Required Fields', 'Please upload both front and back of your Aadhaar card');
      return;
    }

    setUploading(true);
    try {
      await submitVerification(
        documentType,
        frontImage.uri,
        backImage?.uri || null,
        selfie.uri
      );

      Alert.alert(
        'Verification Submitted',
        'Your documents have been submitted for verification. You will be notified once the review is complete.',
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('VerificationPendingScreen');
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('Error submitting verification:', error);
      Alert.alert('Upload Failed', error.message || 'Failed to submit verification. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSkip = () => {
    if (navigation.navigate) {
      (navigation as any).navigate('HomeScreen');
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
          <Text style={styles.headerTitle}>Identity Verification</Text>
          <Text style={styles.headerSubtitle}>
            Upload your ID document & Selfie to verify your profile
          </Text>
        </View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* Document Type Selection */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Select Document Type</Text>
            <Text style={styles.cardSubtitle}>Choose the document you want to verify with</Text>
            <TouchableOpacity
              style={styles.documentTypeButton}
              onPress={() => setShowDocumentPicker(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.documentTypeButtonText}>
                {DOCUMENT_TYPES.find((dt) => dt.value === documentType)?.label || 'Select Document'}
              </Text>
              <Text style={styles.documentTypeArrow}>▼</Text>
            </TouchableOpacity>
            {showDocumentPicker && (
              <View style={styles.documentTypePicker}>
                {DOCUMENT_TYPES.map((dt) => (
                  <TouchableOpacity
                    key={dt.value}
                    style={[
                      styles.documentTypeOption,
                      documentType === dt.value && styles.documentTypeOptionSelected,
                    ]}
                    onPress={() => {
                      setDocumentType(dt.value);
                      setShowDocumentPicker(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.documentTypeOptionText,
                        documentType === dt.value && styles.documentTypeOptionTextSelected,
                      ]}
                    >
                      {dt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Document Upload Section */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {documentType === 'aadhaar' ? 'Aadhaar Card' : DOCUMENT_TYPES.find((dt) => dt.value === documentType)?.label}
            </Text>
            <Text style={styles.cardSubtitle}>
              {documentType === 'aadhaar' ? 'Front & Back Required' : 'Front Required'}
            </Text>

            <View style={styles.aadhaarContainer}>
              {/* Front */}
              <View style={styles.uploadBoxContainer}>
                <Text style={styles.uploadLabel}>Front *</Text>
                <TouchableOpacity
                  style={styles.uploadBox}
                  onPress={handleFrontImage}
                  activeOpacity={0.7}
                  disabled={uploading}
                >
                  {frontImage ? (
                    <>
                      <Image source={{ uri: frontImage.uri }} style={styles.uploadImage} />
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={handleDeleteFrontImage}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.deleteButtonText}>×</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <Text style={styles.plusIcon}>+</Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Back - Only show for Aadhaar */}
              {documentType === 'aadhaar' && (
                <View style={styles.uploadBoxContainer}>
                  <Text style={styles.uploadLabel}>Back *</Text>
                  <TouchableOpacity
                    style={styles.uploadBox}
                    onPress={handleBackImage}
                    activeOpacity={0.7}
                    disabled={uploading}
                  >
                    {backImage ? (
                      <>
                        <Image source={{ uri: backImage.uri }} style={styles.uploadImage} />
                        <TouchableOpacity
                          style={styles.deleteButton}
                          onPress={handleDeleteBackImage}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.deleteButtonText}>×</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <Text style={styles.plusIcon}>+</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          {/* Selfie Upload Section */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Selfie Verification Photo</Text>
            <Text style={styles.cardSubtitle}>Your face should be clearly visible</Text>

            <View style={styles.selfieContainer}>
              <TouchableOpacity
                style={styles.selfieBox}
                onPress={handleSelfie}
                activeOpacity={0.7}
              >
                {selfie ? (
                  <>
                    <Image source={{ uri: selfie.uri }} style={styles.selfieImage} />
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={handleDeleteSelfie}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.deleteButtonText}>×</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <Text style={styles.plusIcon}>+</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Checklist Section */}
          <View style={styles.checklistCard}>
            <View style={styles.checklistItem}>
              <Text style={styles.checkIcon}>✔</Text>
              <Text style={styles.checklistText}>Aadhaar must be original</Text>
            </View>
            <View style={styles.checklistItem}>
              <Text style={styles.checkIcon}>✔</Text>
              <Text style={styles.checklistText}>Selfie must match your Aadhaar photo</Text>
            </View>
            <View style={styles.checklistItem}>
              <Text style={styles.checkIcon}>✔</Text>
              <Text style={styles.checklistText}>No filters or blurred images</Text>
            </View>
            <View style={styles.checklistItem}>
              <Text style={styles.checkIcon}>✔</Text>
              <Text style={styles.checklistText}>Only your face (no group photos)</Text>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, uploading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={uploading}
          >
            {uploading ? (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.submitButtonText}>Uploading...</Text>
              </View>
            ) : (
              <Text style={styles.submitButtonText}>Submit for Verification</Text>
            )}
          </TouchableOpacity>

          {/* Skip Link */}
          <TouchableOpacity onPress={handleSkip} style={styles.skipContainer}>
            <Text style={styles.skipText}>Skip for Later</Text>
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
    borderRadius: 12,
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
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  aadhaarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  uploadBoxContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  uploadLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    fontWeight: '600',
  },
  uploadBox: {
    width: 130,
    height: 130,
    backgroundColor: '#EEEEEE',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  uploadImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  selfieContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  selfieBox: {
    width: 180,
    height: 180,
    backgroundColor: '#EEEEEE',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  selfieImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  plusIcon: {
    fontSize: 48,
    fontWeight: '300',
    color: '#999',
  },
  deleteButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF4444',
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
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 20,
  },
  checklistCard: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    marginTop: 8,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkIcon: {
    fontSize: 16,
    color: '#00A676',
    fontWeight: '700',
    marginRight: 12,
  },
  checklistText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222222',
    flex: 1,
  },
  submitButton: {
    height: 50,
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
  submitButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  documentTypeButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 14,
    marginTop: 8,
  },
  documentTypeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#003B73',
  },
  documentTypeArrow: {
    fontSize: 12,
    color: '#666',
  },
  documentTypePicker: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  documentTypeOption: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  documentTypeOptionSelected: {
    backgroundColor: '#F9D423',
  },
  documentTypeOptionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  documentTypeOptionTextSelected: {
    fontWeight: '700',
    color: '#003B73',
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

