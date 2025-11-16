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
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  RegistrationBasicInfo: undefined;
  RegistrationLocationScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'RegistrationBasicInfo'>;

const GENDER_OPTIONS = [
  { label: 'Male', telugu: 'పురుషుడు' },
  { label: 'Female', telugu: 'మహిళ' },
  { label: 'Other', telugu: 'ఇతరులు' },
];

const MARITAL_STATUS_OPTIONS = [
  { label: 'Single', telugu: 'అవివాహితుడు' },
  { label: 'Divorced', telugu: 'విడాకులు పొందిన' },
  { label: 'Widowed', telugu: 'విధవరుడు' },
];

export default function RegistrationBasicInfoScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [maritalStatus, setMaritalStatus] = useState('');
  const [height, setHeight] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
      if (event.type === 'set' && selectedDate) {
        setDateOfBirth(selectedDate);
      }
    } else {
      if (selectedDate) {
        setDateOfBirth(selectedDate);
      }
    }
  };

  const handleContinue = () => {
    if (!fullName || !gender || !dateOfBirth || !maritalStatus || !height) {
      Alert.alert(
        'Please fill all fields / దయచేసి అన్ని వివరాలు పూర్తి చేయండి',
        'Please fill all fields / దయచేసి అన్ని వివరాలు పూర్తి చేయండి'
      );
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
          <Text style={styles.headerTitle}>Welcome to Vivahabhandan</Text>
          <Text style={styles.headerSubtitle}>Tell us about yourself</Text>
        </View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* Full Name */}
          <View style={styles.fieldContainer}>
            <TextInput
              style={styles.input}
              placeholder="Your Full Name / మీ పేరు"
              placeholderTextColor="#999"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          {/* Gender */}
          <View style={styles.fieldContainer}>
            <View style={styles.buttonGroup}>
              {GENDER_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.label}
                  style={[
                    styles.optionButton,
                    gender === option.label && styles.optionButtonSelected,
                  ]}
                  onPress={() => setGender(option.label)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.optionButtonText,
                      gender === option.label && styles.optionButtonTextSelected,
                    ]}
                  >
                    {option.label} / {option.telugu}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Date of Birth */}
          <View style={styles.fieldContainer}>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <Text style={[styles.dateInputText, !dateOfBirth && styles.placeholderText]}>
                {dateOfBirth ? formatDate(dateOfBirth) : 'DD-MM-YYYY'}
              </Text>
            </TouchableOpacity>
            {showDatePicker && Platform.OS === 'android' && (
              <DateTimePicker
                value={dateOfBirth || new Date()}
                mode="date"
                display="default"
                onChange={handleDateChange}
                maximumDate={new Date()}
              />
            )}
            {showDatePicker && Platform.OS === 'ios' && (
              <>
                <DateTimePicker
                  value={dateOfBirth || new Date()}
                  mode="date"
                  display="spinner"
                  onChange={handleDateChange}
                  maximumDate={new Date()}
                />
                <View style={styles.iosDatePickerContainer}>
                  <TouchableOpacity
                    style={styles.datePickerConfirmButton}
                    onPress={() => setShowDatePicker(false)}
                  >
                    <Text style={styles.datePickerConfirmText}>Done</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>

          {/* Marital Status */}
          <View style={styles.fieldContainer}>
            <View style={styles.buttonGroup}>
              {MARITAL_STATUS_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.label}
                  style={[
                    styles.optionButton,
                    maritalStatus === option.label && styles.optionButtonSelected,
                  ]}
                  onPress={() => setMaritalStatus(option.label)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.optionButtonText,
                      maritalStatus === option.label && styles.optionButtonTextSelected,
                    ]}
                  >
                    {option.label} / {option.telugu}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Height */}
          <View style={styles.fieldContainer}>
            <TextInput
              style={styles.input}
              placeholder="Height (cm) / ఎత్తు (cm)"
              placeholderTextColor="#999"
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
            />
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>Continue / కొనసాగండి</Text>
          </TouchableOpacity>

          {/* Skip Link */}
          <TouchableOpacity onPress={handleSkip} style={styles.skipContainer}>
            <Text style={styles.skipText}>Skip for now / తర్వాత పూర్తి చేస్తాను</Text>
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
    height: 150,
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
  dateInput: {
    height: 50,
    borderWidth: 1,
    borderColor: '#EDEDED',
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  dateInputText: {
    fontSize: 15,
    color: '#222222',
  },
  placeholderText: {
    color: '#999',
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  optionButton: {
    flex: 1,
    minWidth: '30%',
    height: 50,
    borderWidth: 1,
    borderColor: '#003B73',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 6,
    marginBottom: 12,
  },
  optionButtonSelected: {
    backgroundColor: '#003B73',
  },
  optionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B73',
    textAlign: 'center',
  },
  optionButtonTextSelected: {
    color: '#FFFFFF',
  },
  continueButton: {
    height: 54,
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
  iosDatePickerContainer: {
    marginTop: 12,
    alignItems: 'flex-end',
  },
  datePickerConfirmButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#00A676',
    borderRadius: 8,
  },
  datePickerConfirmText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

