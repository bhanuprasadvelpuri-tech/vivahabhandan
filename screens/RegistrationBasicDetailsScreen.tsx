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
  RegistrationBasicDetails: undefined;
  RegistrationProfileDetails: undefined;
  Login: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'RegistrationBasicDetails'>;

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const MOTHER_TONGUE_OPTIONS = ['Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam', 'English'];
const RELIGION_OPTIONS = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Others'];
const CASTE_OPTIONS = ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', 'Others'];
const HEIGHT_OPTIONS = [
  "4'5\"",
  "4'6\"",
  "4'7\"",
  "4'8\"",
  "4'9\"",
  "4'10\"",
  "4'11\"",
  "5'0\"",
  "5'1\"",
  "5'2\"",
  "5'3\"",
  "5'4\"",
  "5'5\"",
  "5'6\"",
  "5'7\"",
  "5'8\"",
  "5'9\"",
  "5'10\"",
  "5'11\"",
  "6'0\"",
  "6'1\"",
  "6'2\"",
  "6'3\"",
  "6'4\"",
  "6'5\"",
];
const MARITAL_STATUS_OPTIONS = ['Never Married', 'Divorced', 'Widowed', 'Separated'];

export default function RegistrationBasicDetailsScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [motherTongue, setMotherTongue] = useState('');
  const [religion, setReligion] = useState('');
  const [caste, setCaste] = useState('');
  const [height, setHeight] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');

  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showMotherTonguePicker, setShowMotherTonguePicker] = useState(false);
  const [showReligionPicker, setShowReligionPicker] = useState(false);
  const [showCastePicker, setShowCastePicker] = useState(false);
  const [showHeightPicker, setShowHeightPicker] = useState(false);
  const [showMaritalStatusPicker, setShowMaritalStatusPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [selectedDay, setSelectedDay] = useState(1);
  const [selectedMonth, setSelectedMonth] = useState(1);
  const [selectedYear, setSelectedYear] = useState(1995);

  const handleContinue = () => {
    if (
      !fullName ||
      !gender ||
      !dateOfBirth ||
      !motherTongue ||
      !religion ||
      !caste ||
      !height ||
      !maritalStatus
    ) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    if (navigation.navigate) {
      (navigation as any).navigate('RegistrationProfileSetup');
    }
  };

  const handleLogin = () => {
    if (navigation.navigate) {
      (navigation as any).navigate('Login');
    }
  };

  const handleDateSelect = () => {
    const formattedDate = `${selectedDay.toString().padStart(2, '0')}/${selectedMonth.toString().padStart(2, '0')}/${selectedYear}`;
    setDateOfBirth(formattedDate);
    setShowDatePicker(false);
  };

  const generateDays = () => {
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  };

  const generateMonths = () => {
    return Array.from({ length: 12 }, (_, i) => i + 1);
  };

  const generateYears = () => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 100 }, (_, i) => currentYear - i);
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
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Basic Details</Text>
          <Text style={styles.headerSubtitle}>
            Tell us about yourself (మీ వివరాలు ఇవ్వండి)
          </Text>
        </View>

        {/* White Floating Card */}
        <View style={styles.card}>
          {/* Full Name */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor="#999"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          {/* Gender */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Gender</Text>
            <TouchableOpacity style={styles.input} onPress={() => setShowGenderPicker(true)}>
              <Text style={[styles.inputText, !gender && styles.placeholderText]}>
                {gender || 'Select gender'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Date of Birth */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Date of Birth</Text>
            <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
              <Text style={[styles.inputText, !dateOfBirth && styles.placeholderText]}>
                {dateOfBirth || 'DD/MM/YYYY'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Mother Tongue */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Mother Tongue</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowMotherTonguePicker(true)}
            >
              <Text style={[styles.inputText, !motherTongue && styles.placeholderText]}>
                {motherTongue || 'Select mother tongue'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Religion */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Religion</Text>
            <TouchableOpacity style={styles.input} onPress={() => setShowReligionPicker(true)}>
              <Text style={[styles.inputText, !religion && styles.placeholderText]}>
                {religion || 'Select religion'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Caste */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Caste</Text>
            <TouchableOpacity style={styles.input} onPress={() => setShowCastePicker(true)}>
              <Text style={[styles.inputText, !caste && styles.placeholderText]}>
                {caste || 'Select caste'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Height */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Height</Text>
            <TouchableOpacity style={styles.input} onPress={() => setShowHeightPicker(true)}>
              <Text style={[styles.inputText, !height && styles.placeholderText]}>
                {height || 'Select height'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Marital Status */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Marital Status</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowMaritalStatusPicker(true)}
            >
              <Text style={[styles.inputText, !maritalStatus && styles.placeholderText]}>
                {maritalStatus || 'Select marital status'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>

          {/* Login Link */}
          <TouchableOpacity onPress={handleLogin} style={styles.loginLinkContainer}>
            <Text style={styles.loginLink}>Already have an account? Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Gender Picker Modal */}
      {renderPickerModal(
        showGenderPicker,
        () => setShowGenderPicker(false),
        GENDER_OPTIONS,
        gender,
        setGender,
        'Select Gender'
      )}

      {/* Mother Tongue Picker Modal */}
      {renderPickerModal(
        showMotherTonguePicker,
        () => setShowMotherTonguePicker(false),
        MOTHER_TONGUE_OPTIONS,
        motherTongue,
        setMotherTongue,
        'Select Mother Tongue'
      )}

      {/* Religion Picker Modal */}
      {renderPickerModal(
        showReligionPicker,
        () => setShowReligionPicker(false),
        RELIGION_OPTIONS,
        religion,
        setReligion,
        'Select Religion'
      )}

      {/* Caste Picker Modal */}
      {renderPickerModal(
        showCastePicker,
        () => setShowCastePicker(false),
        CASTE_OPTIONS,
        caste,
        setCaste,
        'Select Caste'
      )}

      {/* Height Picker Modal */}
      {renderPickerModal(
        showHeightPicker,
        () => setShowHeightPicker(false),
        HEIGHT_OPTIONS,
        height,
        setHeight,
        'Select Height'
      )}

      {/* Marital Status Picker Modal */}
      {renderPickerModal(
        showMaritalStatusPicker,
        () => setShowMaritalStatusPicker(false),
        MARITAL_STATUS_OPTIONS,
        maritalStatus,
        setMaritalStatus,
        'Select Marital Status'
      )}

      {/* Date Picker Modal */}
      <Modal
        visible={showDatePicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDatePicker(false)}
        >
          <View style={styles.datePickerModal}>
            <Text style={styles.modalTitle}>Select Date of Birth</Text>
            <View style={styles.datePickerContainer}>
              <View style={styles.datePickerColumn}>
                <Text style={styles.datePickerLabel}>Day</Text>
                <ScrollView style={styles.datePickerScroll}>
                  {generateDays().map((day) => (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.datePickerOption,
                        selectedDay === day && styles.datePickerOptionSelected,
                      ]}
                      onPress={() => setSelectedDay(day)}
                    >
                      <Text
                        style={[
                          styles.datePickerOptionText,
                          selectedDay === day && styles.datePickerOptionTextSelected,
                        ]}
                      >
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.datePickerColumn}>
                <Text style={styles.datePickerLabel}>Month</Text>
                <ScrollView style={styles.datePickerScroll}>
                  {generateMonths().map((month) => (
                    <TouchableOpacity
                      key={month}
                      style={[
                        styles.datePickerOption,
                        selectedMonth === month && styles.datePickerOptionSelected,
                      ]}
                      onPress={() => {
                        setSelectedMonth(month);
                        const daysInMonth = new Date(selectedYear, month, 0).getDate();
                        if (selectedDay > daysInMonth) {
                          setSelectedDay(daysInMonth);
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.datePickerOptionText,
                          selectedMonth === month && styles.datePickerOptionTextSelected,
                        ]}
                      >
                        {month}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.datePickerColumn}>
                <Text style={styles.datePickerLabel}>Year</Text>
                <ScrollView style={styles.datePickerScroll}>
                  {generateYears().map((year) => (
                    <TouchableOpacity
                      key={year}
                      style={[
                        styles.datePickerOption,
                        selectedYear === year && styles.datePickerOptionSelected,
                      ]}
                      onPress={() => {
                        setSelectedYear(year);
                        const daysInMonth = new Date(year, selectedMonth, 0).getDate();
                        if (selectedDay > daysInMonth) {
                          setSelectedDay(daysInMonth);
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.datePickerOptionText,
                          selectedYear === year && styles.datePickerOptionTextSelected,
                        ]}
                      >
                        {year}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            <View style={styles.datePickerActions}>
              <TouchableOpacity
                style={styles.datePickerCancel}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={styles.datePickerCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.datePickerConfirm} onPress={handleDateSelect}>
                <Text style={styles.datePickerConfirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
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
  fieldContainer: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B73',
    marginBottom: 6,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#EDEDED',
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  inputText: {
    fontSize: 15,
    color: '#222222',
  },
  placeholderText: {
    color: '#999',
  },
  continueButton: {
    height: 52,
    backgroundColor: '#F9D423',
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
    color: '#000000',
    letterSpacing: 0.5,
  },
  loginLinkContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  loginLink: {
    fontSize: 14,
    color: '#D7263D',
    fontWeight: '600',
    textAlign: 'center',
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
    backgroundColor: '#D7263D',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  datePickerModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  datePickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  datePickerColumn: {
    flex: 1,
    marginHorizontal: 4,
  },
  datePickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B73',
    textAlign: 'center',
    marginBottom: 8,
  },
  datePickerScroll: {
    maxHeight: 200,
  },
  datePickerOption: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 4,
    backgroundColor: '#EDEDED',
    alignItems: 'center',
  },
  datePickerOptionSelected: {
    backgroundColor: '#F9D423',
  },
  datePickerOptionText: {
    fontSize: 14,
    color: '#222222',
  },
  datePickerOptionTextSelected: {
    fontWeight: '700',
    color: '#000000',
  },
  datePickerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  datePickerCancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#EDEDED',
    alignItems: 'center',
    marginRight: 8,
  },
  datePickerCancelText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222222',
  },
  datePickerConfirm: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#D7263D',
    alignItems: 'center',
    marginLeft: 8,
  },
  datePickerConfirmText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

