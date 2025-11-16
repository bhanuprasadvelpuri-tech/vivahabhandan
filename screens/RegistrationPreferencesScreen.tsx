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
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  RegistrationPreferencesScreen: undefined;
  RegistrationBioScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'RegistrationPreferencesScreen'
>;

const RELIGION_OPTIONS = [
  'Any',
  'Hindu',
  'Muslim',
  'Christian',
  'Sikh',
  'Jain',
  'Buddhist',
  'Parsi',
  'Jewish',
  'Atheist',
  'Spiritual',
  'Other',
  'Inter-religion',
  'No preference',
  'Open to all',
];

const CASTE_OPTIONS = [
  'Any',
  'Brahmin',
  'Kshatriya',
  'Vaishya',
  'Shudra',
  'Reddy',
  'Kamma',
  'Kapu',
  'Naidu',
  'Vellalar',
  'Nair',
  'Patel',
  'Jat',
  'Rajput',
  'Gowda',
  'Lingayat',
  'Maratha',
  'Gujarati',
  'Punjabi',
  'Other',
];

const EDUCATION_OPTIONS = [
  'Any',
  '10th',
  '12th',
  'Degree',
  'B.Tech',
  'M.Tech',
  'MBA',
  'Medicine',
  'Govt Job',
  'Private',
];

const JOB_TYPE_OPTIONS = ['Any', 'Govt', 'Private', 'Business', 'Abroad'];

export default function RegistrationPreferencesScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [preferredReligion, setPreferredReligion] = useState('Any');
  const [preferredCaste, setPreferredCaste] = useState('Any');
  const [preferredEducation, setPreferredEducation] = useState('Any');
  const [preferredJobType, setPreferredJobType] = useState('Any');
  const [minimumSalary, setMinimumSalary] = useState('');
  const [lifestyleChoices, setLifestyleChoices] = useState({
    diet: '', // 'Veg' or 'Non-Veg'
    alcohol: '', // 'Yes' or 'No'
    smoking: '', // 'Yes' or 'No'
  });

  const [showReligionPicker, setShowReligionPicker] = useState(false);
  const [showCastePicker, setShowCastePicker] = useState(false);
  const [showEducationPicker, setShowEducationPicker] = useState(false);
  const [showJobTypePicker, setShowJobTypePicker] = useState(false);

  const toggleLifestyleChoice = (category: 'diet' | 'alcohol' | 'smoking', value: string) => {
    setLifestyleChoices((prev) => ({
      ...prev,
      [category]: prev[category] === value ? '' : value,
    }));
  };

  const getLifestyleSummary = (): string => {
    const parts: string[] = [];
    if (lifestyleChoices.diet) parts.push(`Diet: ${lifestyleChoices.diet}`);
    if (lifestyleChoices.alcohol) parts.push(`Alcohol: ${lifestyleChoices.alcohol}`);
    if (lifestyleChoices.smoking) parts.push(`Smoking: ${lifestyleChoices.smoking}`);
    return parts.length > 0 ? parts.join(', ') : 'Not specified';
  };

  const handleContinue = () => {
    if (preferredReligion === 'Any' || !preferredReligion) {
      Alert.alert('Validation Error', 'Please select a preferred religion');
      return;
    }
    if (preferredEducation === 'Any' || !preferredEducation) {
      Alert.alert('Validation Error', 'Please select a preferred education level');
      return;
    }
    if (preferredJobType === 'Any' || !preferredJobType) {
      Alert.alert('Validation Error', 'Please select a preferred job type');
      return;
    }
    if (minimumSalary && (isNaN(Number(minimumSalary)) || Number(minimumSalary) <= 0)) {
      Alert.alert('Validation Error', 'Minimum salary must be a positive number');
      return;
    }

    if (navigation.navigate) {
      (navigation as any).navigate('RegistrationBioScreen');
    }
  };

  const handleSkip = () => {
    if (navigation.navigate) {
      (navigation as any).navigate('RegistrationBioScreen');
    }
  };

  const renderPickerModal = (
    visible: boolean,
    onClose: () => void,
    options: string[],
    selectedValue: string,
    onSelect: (value: string) => void,
    title: string
  ) => (
    <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{title}</Text>
          <ScrollView>
            {options.map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.modalOption,
                  selectedValue === option && styles.modalOptionSelected,
                ]}
                onPress={() => {
                  onSelect(option);
                  onClose();
                }}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    selectedValue === option && styles.modalOptionTextSelected,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity style={styles.modalCancel} onPress={onClose}>
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Your Preferences</Text>
          <Text style={styles.headerSubtitle}>Tell us what you are looking for</Text>
        </View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* Preferred Religion */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Preferred Religion</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowReligionPicker(true)}
            >
              <Text style={styles.dropdownText}>{preferredReligion}</Text>
            </TouchableOpacity>
          </View>

          {/* Preferred Caste/Sub-caste */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Preferred Caste/Sub-caste</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowCastePicker(true)}
            >
              <Text style={styles.dropdownText}>{preferredCaste}</Text>
            </TouchableOpacity>
          </View>

          {/* Preferred Education */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Preferred Education</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowEducationPicker(true)}
            >
              <Text style={styles.dropdownText}>{preferredEducation}</Text>
            </TouchableOpacity>
          </View>

          {/* Preferred Job Type */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Preferred Job Type</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowJobTypePicker(true)}
            >
              <Text style={styles.dropdownText}>{preferredJobType}</Text>
            </TouchableOpacity>
          </View>

          {/* Minimum Salary */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Minimum Salary</Text>
            <TextInput
              style={styles.input}
              placeholder="Minimum Salary / కనీసం జీతం"
              placeholderTextColor="#999"
              value={minimumSalary}
              onChangeText={setMinimumSalary}
              keyboardType="numeric"
            />
          </View>

          {/* Lifestyle Choices */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Lifestyle Choices</Text>

            {/* Diet */}
            <View style={styles.lifestyleRow}>
              <Text style={styles.lifestyleLabel}>Diet:</Text>
              <View style={styles.lifestyleButtons}>
                <TouchableOpacity
                  style={[
                    styles.lifestyleButton,
                    lifestyleChoices.diet === 'Veg' && styles.lifestyleButtonSelected,
                  ]}
                  onPress={() => toggleLifestyleChoice('diet', 'Veg')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.lifestyleButtonText,
                      lifestyleChoices.diet === 'Veg' && styles.lifestyleButtonTextSelected,
                    ]}
                  >
                    Veg
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.lifestyleButton,
                    lifestyleChoices.diet === 'Non-Veg' && styles.lifestyleButtonSelected,
                  ]}
                  onPress={() => toggleLifestyleChoice('diet', 'Non-Veg')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.lifestyleButtonText,
                      lifestyleChoices.diet === 'Non-Veg' && styles.lifestyleButtonTextSelected,
                    ]}
                  >
                    Non-Veg
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Alcohol */}
            <View style={styles.lifestyleRow}>
              <Text style={styles.lifestyleLabel}>Alcohol:</Text>
              <View style={styles.lifestyleButtons}>
                <TouchableOpacity
                  style={[
                    styles.lifestyleButton,
                    lifestyleChoices.alcohol === 'Yes' && styles.lifestyleButtonSelected,
                  ]}
                  onPress={() => toggleLifestyleChoice('alcohol', 'Yes')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.lifestyleButtonText,
                      lifestyleChoices.alcohol === 'Yes' && styles.lifestyleButtonTextSelected,
                    ]}
                  >
                    Yes
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.lifestyleButton,
                    lifestyleChoices.alcohol === 'No' && styles.lifestyleButtonSelected,
                  ]}
                  onPress={() => toggleLifestyleChoice('alcohol', 'No')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.lifestyleButtonText,
                      lifestyleChoices.alcohol === 'No' && styles.lifestyleButtonTextSelected,
                    ]}
                  >
                    No
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Smoking */}
            <View style={styles.lifestyleRow}>
              <Text style={styles.lifestyleLabel}>Smoking:</Text>
              <View style={styles.lifestyleButtons}>
                <TouchableOpacity
                  style={[
                    styles.lifestyleButton,
                    lifestyleChoices.smoking === 'Yes' && styles.lifestyleButtonSelected,
                  ]}
                  onPress={() => toggleLifestyleChoice('smoking', 'Yes')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.lifestyleButtonText,
                      lifestyleChoices.smoking === 'Yes' && styles.lifestyleButtonTextSelected,
                    ]}
                  >
                    Yes
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.lifestyleButton,
                    lifestyleChoices.smoking === 'No' && styles.lifestyleButtonSelected,
                  ]}
                  onPress={() => toggleLifestyleChoice('smoking', 'No')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.lifestyleButtonText,
                      lifestyleChoices.smoking === 'No' && styles.lifestyleButtonTextSelected,
                    ]}
                  >
                    No
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Preferences Summary Box */}
          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>Your Preferences Summary</Text>
            <Text style={styles.summaryText}>Religion: {preferredReligion}</Text>
            <Text style={styles.summaryText}>Caste: {preferredCaste}</Text>
            <Text style={styles.summaryText}>Education: {preferredEducation}</Text>
            <Text style={styles.summaryText}>Job Type: {preferredJobType}</Text>
            <Text style={styles.summaryText}>
              Salary: {minimumSalary || 'Not specified'}
            </Text>
            <Text style={styles.summaryText}>Lifestyle: {getLifestyleSummary()}</Text>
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

      {/* Religion Picker Modal */}
      {renderPickerModal(
        showReligionPicker,
        () => setShowReligionPicker(false),
        RELIGION_OPTIONS,
        preferredReligion,
        setPreferredReligion,
        'Select Preferred Religion'
      )}

      {/* Caste Picker Modal */}
      {renderPickerModal(
        showCastePicker,
        () => setShowCastePicker(false),
        CASTE_OPTIONS,
        preferredCaste,
        setPreferredCaste,
        'Select Preferred Caste'
      )}

      {/* Education Picker Modal */}
      {renderPickerModal(
        showEducationPicker,
        () => setShowEducationPicker(false),
        EDUCATION_OPTIONS,
        preferredEducation,
        setPreferredEducation,
        'Select Preferred Education'
      )}

      {/* Job Type Picker Modal */}
      {renderPickerModal(
        showJobTypePicker,
        () => setShowJobTypePicker(false),
        JOB_TYPE_OPTIONS,
        preferredJobType,
        setPreferredJobType,
        'Select Preferred Job Type'
      )}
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
    marginBottom: 6,
  },
  dropdown: {
    height: 50,
    borderWidth: 1,
    borderColor: '#EDEDED',
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  dropdownText: {
    fontSize: 15,
    color: '#222222',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#EDEDED',
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#222222',
  },
  lifestyleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  lifestyleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B73',
    width: 80,
  },
  lifestyleButtons: {
    flexDirection: 'row',
    flex: 1,
    marginHorizontal: -6,
  },
  lifestyleButton: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#003B73',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 6,
  },
  lifestyleButtonSelected: {
    backgroundColor: '#003B73',
  },
  lifestyleButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B73',
  },
  lifestyleButtonTextSelected: {
    color: '#FFFFFF',
  },
  summaryBox: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003B73',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 14,
    color: '#222222',
    marginBottom: 6,
    lineHeight: 20,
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
    textDecorationLine: 'underline',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222222',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalOption: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: '#EDEDED',
  },
  modalOptionSelected: {
    backgroundColor: '#F9D423',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#222222',
  },
  modalOptionTextSelected: {
    fontWeight: '700',
    color: '#000000',
  },
  modalCancel: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 8,
    backgroundColor: '#003B73',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});

