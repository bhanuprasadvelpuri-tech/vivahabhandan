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
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  RegistrationLocationScreen: undefined;
  RegistrationPhotoUploadScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'RegistrationLocationScreen'>;

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

const DISTRICT_MAP: Record<string, string[]> = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Tirupati'],
  'Telangana': ['Hyderabad', 'Warangal', 'Karimnagar', 'Nizamabad', 'Khammam', 'Mahabubnagar'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli'],
  'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum', 'Gulbarga'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Kannur'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer', 'Udaipur'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Allahabad', 'Meerut'],
  'Delhi': ['Central Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi', 'New Delhi'],
  'Punjab': ['Amritsar', 'Ludhiana', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali'],
  'Haryana': ['Gurgaon', 'Faridabad', 'Panipat', 'Ambala', 'Yamunanagar', 'Karnal'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain', 'Raipur'],
};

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
];

const MARITAL_STATUS_OPTIONS = ['Single', 'Divorced', 'Widowed'];

export default function RegistrationLocationScreen() {
  const navigation = useNavigation<NavigationProp>();

  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [ageMin, setAgeMin] = useState(18);
  const [ageMax, setAgeMax] = useState(45);
  const [preferredCaste, setPreferredCaste] = useState('Any');
  const [maritalStatus, setMaritalStatus] = useState<string[]>([]);
  const [radius, setRadius] = useState(50);

  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showDistrictPicker, setShowDistrictPicker] = useState(false);
  const [showCastePicker, setShowCastePicker] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  const availableDistricts = state ? DISTRICT_MAP[state] || [] : [];

  const handleDetectLocation = async () => {
    setIsDetectingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to detect your location');
        setIsDetectingLocation(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (reverseGeocode.length > 0) {
        const address = reverseGeocode[0];
        if (address.region) setState(address.region);
        if (address.district) setDistrict(address.district);
        if (address.city || address.name) setCity(address.city || address.name || '');
        Alert.alert('Success', 'Location detected successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to detect location. Please enter manually.');
    } finally {
      setIsDetectingLocation(false);
    }
  };

  const toggleMaritalStatus = (status: string) => {
    setMaritalStatus((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  const handleContinue = () => {
    if (!state || !district || !city) {
      Alert.alert('Error', 'Please fill all location fields (State, District, City)');
      return;
    }
    if (ageMin < 18 || ageMin > 45 || ageMax < 18 || ageMax > 45 || ageMin > ageMax) {
      Alert.alert('Error', 'Age range must be between 18 and 45 years');
      return;
    }
    if (radius < 10 || radius > 200) {
      Alert.alert('Error', 'Distance radius must be between 10 and 200 km');
      return;
    }
    if (navigation.navigate) {
      (navigation as any).navigate('RegistrationPhotoUploadScreen');
    }
  };

  const handleSkip = () => {
    if (navigation.navigate) {
      (navigation as any).navigate('RegistrationPhotoUploadScreen');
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
          <Text style={styles.headerTitle}>Your Location</Text>
          <Text style={styles.headerSubtitle}>Tell us where you live & your preferences</Text>
        </View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {/* Auto Detect Button */}
          <TouchableOpacity
            style={styles.detectButton}
            onPress={handleDetectLocation}
            disabled={isDetectingLocation}
            activeOpacity={0.8}
          >
            <Text style={styles.detectButtonText}>
              {isDetectingLocation ? 'Detecting...' : 'Auto Detect My Location'}
            </Text>
          </TouchableOpacity>

          {/* State Dropdown */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>State</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowStatePicker(true)}
            >
              <Text style={[styles.dropdownText, !state && styles.placeholderText]}>
                {state || 'Select state'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* District Dropdown */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>District</Text>
            <TouchableOpacity
              style={[styles.dropdown, !state && styles.dropdownDisabled]}
              onPress={() => state && setShowDistrictPicker(true)}
              disabled={!state}
            >
              <Text style={[styles.dropdownText, !district && styles.placeholderText]}>
                {district || (state ? 'Select district' : 'Select state first')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* City/Village Input */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>City/Village</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter city or village"
              placeholderTextColor="#999"
              value={city}
              onChangeText={setCity}
            />
          </View>

          {/* Partner Preferences Section */}
          <Text style={styles.sectionLabel}>Partner Preferences</Text>

          {/* Age Range */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Preferred Age Range</Text>
            <View style={styles.ageRangeContainer}>
              <View style={styles.ageInputRow}>
                <Text style={styles.ageLabel}>Min:</Text>
                <TextInput
                  style={styles.ageInput}
                  value={ageMin.toString()}
                  onChangeText={(text) => {
                    const num = parseInt(text) || 18;
                    if (num >= 18 && num <= 45 && num <= ageMax) {
                      setAgeMin(num);
                    }
                  }}
                  keyboardType="numeric"
                />
                <Text style={styles.ageLabel}>Max:</Text>
                <TextInput
                  style={styles.ageInput}
                  value={ageMax.toString()}
                  onChangeText={(text) => {
                    const num = parseInt(text) || 45;
                    if (num >= 18 && num <= 45 && num >= ageMin) {
                      setAgeMax(num);
                    }
                  }}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* Preferred Caste */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Preferred Caste</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowCastePicker(true)}
            >
              <Text style={styles.dropdownText}>{preferredCaste}</Text>
            </TouchableOpacity>
          </View>

          {/* Marital Status */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Preferred Marital Status</Text>
            <View style={styles.maritalStatusContainer}>
              {MARITAL_STATUS_OPTIONS.map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.maritalStatusButton,
                    maritalStatus.includes(status) && styles.maritalStatusButtonSelected,
                  ]}
                  onPress={() => toggleMaritalStatus(status)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.maritalStatusText,
                      maritalStatus.includes(status) && styles.maritalStatusTextSelected,
                    ]}
                  >
                    {status}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Distance Radius */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Distance Radius (km)</Text>
            <View style={styles.radiusContainer}>
              <View style={styles.radiusInputRow}>
                <Text style={styles.radiusLabel}>10 km</Text>
                <TextInput
                  style={styles.radiusInput}
                  value={radius.toString()}
                  onChangeText={(text) => {
                    const num = parseInt(text) || 50;
                    if (num >= 10 && num <= 200) {
                      setRadius(num);
                    }
                  }}
                  keyboardType="numeric"
                />
                <Text style={styles.radiusLabel}>200 km</Text>
              </View>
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

      {/* State Picker Modal */}
      {renderPickerModal(
        showStatePicker,
        () => setShowStatePicker(false),
        INDIAN_STATES,
        state,
        (value) => {
          setState(value);
          setDistrict('');
          setCity('');
        },
        'Select State'
      )}

      {/* District Picker Modal */}
      {renderPickerModal(
        showDistrictPicker,
        () => setShowDistrictPicker(false),
        availableDistricts,
        district,
        setDistrict,
        'Select District'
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
  detectButton: {
    height: 50,
    backgroundColor: '#F9D423',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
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
  detectButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#003B73',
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
  sectionLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#003B73',
    marginTop: 8,
    marginBottom: 16,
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
  dropdownDisabled: {
    opacity: 0.5,
  },
  dropdownText: {
    fontSize: 15,
    color: '#222222',
  },
  placeholderText: {
    color: '#999',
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
  ageRangeContainer: {
    marginTop: 8,
  },
  ageInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ageLabel: {
    fontSize: 14,
    color: '#003B73',
    fontWeight: '600',
    marginRight: 8,
  },
  ageInput: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EDEDED',
    padding: 10,
    fontSize: 14,
    color: '#222222',
    textAlign: 'center',
    marginHorizontal: 8,
  },
  maritalStatusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginHorizontal: -6,
  },
  maritalStatusButton: {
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
  maritalStatusButtonSelected: {
    backgroundColor: '#003B73',
  },
  maritalStatusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B73',
    textAlign: 'center',
  },
  maritalStatusTextSelected: {
    color: '#FFFFFF',
  },
  radiusContainer: {
    marginTop: 8,
  },
  radiusInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  radiusLabel: {
    fontSize: 14,
    color: '#003B73',
    fontWeight: '600',
  },
  radiusInput: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EDEDED',
    padding: 10,
    fontSize: 14,
    color: '#222222',
    textAlign: 'center',
    marginHorizontal: 12,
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
