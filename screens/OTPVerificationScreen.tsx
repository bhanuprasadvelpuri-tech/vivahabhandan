import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { sendOTP, verifyOTP, storeUserProfile } from '../utils/firebase/phoneAuth';
import { auth } from '../firebaseConfig';

type RootStackParamList = {
  OTPVerification: {
    phoneNumber: string;
    fullName?: string;
    gender?: string;
    dateOfBirth?: string;
  };
  RegistrationPreferencesScreen: undefined;
  HomeScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'OTPVerification'>;
type OTPVerificationRouteProp = RouteProp<RootStackParamList, 'OTPVerification'>;

export default function OTPVerificationScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<OTPVerificationRouteProp>();
  const { phoneNumber, fullName, gender, dateOfBirth } = route.params || { phoneNumber: '' };

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleSendOTP = async () => {
    if (!phoneNumber) {
      Alert.alert('Error', 'Phone number is required');
      return;
    }

    setSendingOTP(true);
    try {
      await sendOTP(phoneNumber);
      setOtpSent(true);
      setTimer(60); // Reset timer to 60 seconds
      setCanResend(false);
      Alert.alert('OTP Sent', 'OTP has been sent to your mobile number');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send OTP');
    } finally {
      setSendingOTP(false);
    }
  };

  useEffect(() => {
    // Send OTP automatically when screen loads
    const sendInitialOTP = async () => {
      if (phoneNumber && !otpSent) {
        await handleSendOTP();
      }
    };
    sendInitialOTP();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phoneNumber]);

  useEffect(() => {
    // Auto-focus first input after OTP is sent
    if (otpSent && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [otpSent]);

  useEffect(() => {
    // Timer countdown
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleOtpChange = (value: string, index: number) => {
    // Only allow numeric input
    const numericValue = value.replace(/[^0-9]/g, '');

    if (numericValue.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = numericValue;
      setOtp(newOtp);

      // Auto-advance to next input
      if (numericValue && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    // Handle backspace to go to previous input
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (!canResend || !phoneNumber) return;

    await handleSendOTP();
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      Alert.alert('Error', 'Please enter complete 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      // Verify OTP with Firebase
      await verifyOTP(otpString);

      // Get current user
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not found after verification');
      }

      // Store user profile in Firestore
      await storeUserProfile(user.uid, {
        phoneNumber: phoneNumber,
        fullName: fullName || '',
        gender: gender || '',
        dateOfBirth: dateOfBirth || '',
        createdAt: new Date(),
      });

      // Navigate to Preferences screen
      navigation.replace('RegistrationPreferencesScreen');
    } catch (error: any) {
      Alert.alert('Verification Failed', error.message || 'Invalid OTP. Please try again.');
      // Clear OTP on error
      setOtp(['', '', '', '', '', '']);
      if (inputRefs.current[0]) {
        inputRefs.current[0].focus();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChangeNumber = () => {
    if (navigation.goBack) {
      navigation.goBack();
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>OTP Verification</Text>
          <Text style={styles.headerSubtitle}>
            Enter the 6-digit OTP sent to {phoneNumber ? `+91${phoneNumber}` : 'your mobile'}
          </Text>
          {sendingOTP && (
            <View style={styles.sendingIndicator}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.sendingText}>Sending OTP...</Text>
            </View>
          )}
        </View>

        {/* White Floating Card */}
        <View style={styles.card}>
          <Text style={styles.label}>Enter OTP</Text>

          {/* OTP Input Boxes */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (inputRefs.current[index] = ref)}
                style={styles.otpBox}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="numeric"
                maxLength={1}
                selectTextOnFocus
              />
            ))}
          </View>

          {/* Timer + Resend */}
          <View style={styles.timerContainer}>
            <Text style={styles.timerText}>{formatTimer(timer)}</Text>
            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Didn't receive OTP? </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={!canResend}
                activeOpacity={canResend ? 0.7 : 1}
              >
                <Text
                  style={[
                    styles.resendLink,
                    !canResend && styles.resendLinkDisabled,
                  ]}
                >
                  Resend
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            style={[styles.verifyButton, loading && styles.verifyButtonDisabled]}
            onPress={handleVerify}
            activeOpacity={0.8}
            disabled={loading || !otpSent}
          >
            {loading ? (
              <ActivityIndicator color="#000000" />
            ) : (
              <Text style={styles.verifyButtonText}>Verify & Continue</Text>
            )}
          </TouchableOpacity>

          {/* Edit Number Option */}
          <TouchableOpacity
            onPress={handleChangeNumber}
            style={styles.changeNumberContainer}
          >
            <Text style={styles.changeNumberText}>Change mobile number</Text>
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
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
    marginBottom: 16,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  otpBox: {
    width: 45,
    height: 55,
    backgroundColor: '#EDEDED',
    borderRadius: 10,
    fontSize: 20,
    letterSpacing: 8,
    textAlign: 'center',
    fontWeight: '700',
    color: '#222',
    ...Platform.select({
      ios: {
        paddingHorizontal: 0,
      },
      android: {
        paddingHorizontal: 0,
      },
    }),
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timerText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#D7263D',
    marginBottom: 12,
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendText: {
    fontSize: 14,
    color: '#222',
  },
  resendLink: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D7263D',
  },
  resendLinkDisabled: {
    color: '#999',
    opacity: 0.5,
  },
  verifyButton: {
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
  verifyButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
    letterSpacing: 0.5,
  },
  changeNumberContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  changeNumberText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D7263D',
    textAlign: 'center',
  },
  sendingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  sendingText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginLeft: 8,
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
});

