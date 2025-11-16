import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  VerificationPendingScreen: undefined;
  HomeScreen: undefined;
};

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'VerificationPendingScreen'
>;

export default function VerificationPendingScreen() {
  const navigation = useNavigation<NavigationProp>();

  const handleGoToHome = () => {
    if (navigation.navigate) {
      (navigation as any).navigate('HomeScreen');
    }
  };

  const handleCheckStatus = () => {
    Alert.alert('Status', 'Currently under review');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Verification In Progress</Text>
          <Text style={styles.headerSubtitle}>Your documents are being reviewed</Text>
        </View>

        {/* Content Container */}
        <View style={styles.contentContainer}>
          {/* Big Success / Wait Illustration */}
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Text style={styles.hourglassIcon}>⌛</Text>
            </View>
          </View>

          {/* Status Box */}
          <View style={styles.statusBox}>
            <Text style={styles.statusText}>
              We received your Aadhaar & Selfie.
            </Text>
            <Text style={styles.statusText}>
              Verification usually takes 10–30 minutes.
            </Text>
            <Text style={styles.statusText}>
              You will be notified once completed.
            </Text>
          </View>

          {/* Tick List */}
          <View style={styles.tickList}>
            <View style={styles.tickItem}>
              <Text style={styles.tickIcon}>✔</Text>
              <Text style={styles.tickText}>Aadhaar uploaded</Text>
            </View>
            <View style={styles.tickItem}>
              <Text style={styles.tickIcon}>✔</Text>
              <Text style={styles.tickText}>Selfie uploaded</Text>
            </View>
            <View style={styles.tickItem}>
              <Text style={styles.tickIcon}>✔</Text>
              <Text style={styles.tickText}>Details submitted</Text>
            </View>
            <View style={styles.tickItem}>
              <Text style={styles.pendingIcon}>⏳</Text>
              <Text style={styles.tickText}>Awaiting approval</Text>
            </View>
          </View>

          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={styles.progressFill} />
            </View>
          </View>

          {/* Buttons */}
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleGoToHome}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Go to Home</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleCheckStatus}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryButtonText}>Check Status Again</Text>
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
    justifyContent: 'center',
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
  contentContainer: {
    flex: 1,
    padding: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 32,
    alignItems: 'center',
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#003B73',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hourglassIcon: {
    fontSize: 60,
    color: '#FFFFFF',
  },
  statusBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    width: '100%',
    alignItems: 'center',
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
  statusText: {
    fontSize: 15,
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 22,
  },
  tickList: {
    width: '100%',
    marginBottom: 24,
  },
  tickItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  tickIcon: {
    fontSize: 18,
    color: '#00A676',
    fontWeight: '700',
    marginRight: 12,
    width: 24,
  },
  pendingIcon: {
    fontSize: 18,
    color: '#FFA500',
    fontWeight: '700',
    marginRight: 12,
    width: 24,
  },
  tickText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
    flex: 1,
  },
  progressContainer: {
    width: '100%',
    marginBottom: 32,
  },
  progressBar: {
    height: 10,
    backgroundColor: '#EEE',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '70%',
    backgroundColor: '#003B73',
    borderRadius: 6,
  },
  primaryButton: {
    height: 48,
    backgroundColor: '#00A676',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 16,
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
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  secondaryButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    color: '#003B73',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

