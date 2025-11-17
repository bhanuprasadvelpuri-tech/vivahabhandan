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
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import { processPayment, checkPaymentStatus } from '../utils/cashfree/cashfreeService';

type RootStackParamList = {
  TestPayment: undefined;
  PaymentSuccess: {
    orderId: string;
    amount: number;
  };
  PaymentFailed: {
    orderId?: string;
    error: string;
  };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'TestPayment'>;

export default function TestPaymentScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const handlePayNow = async () => {
    // Validate amount
    const paymentAmount = parseFloat(amount);
    if (!amount || isNaN(paymentAmount) || paymentAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0');
      return;
    }

    if (paymentAmount < 1) {
      Alert.alert('Minimum Amount', 'Minimum payment amount is ₹1');
      return;
    }

    setLoading(true);
    setOrderId(null);

    try {
      // Process payment: Create order → Generate session → Open payment page
      const result = await processPayment(paymentAmount, {
        customer_name: 'Test User',
        customer_email: 'test@example.com',
        customer_phone: '9999999999',
      });

      setOrderId(result.orderId);

      // Open payment URL in browser
      await WebBrowser.openBrowserAsync(result.paymentUrl, {
        showTitle: true,
        enableBarCollapsing: false,
      });

      // After browser closes, poll payment status (UPI payments may take time)
      // Poll up to 5 times with increasing delays for UPI payments
      let pollCount = 0;
      const maxPolls = 5;
      const pollDelays = [2000, 3000, 5000, 5000, 5000]; // Progressive delays

      const pollPaymentStatus = async (delay: number) => {
        setTimeout(async () => {
          try {
            const status = await checkPaymentStatus(result.orderId);
            
            if (status.payment_status === 'SUCCESS') {
              // Payment successful - navigate to success screen
              navigation.navigate('PaymentSuccess', {
                orderId: result.orderId,
                amount: paymentAmount,
              });
            } else if (status.payment_status === 'FAILED') {
              navigation.navigate('PaymentFailed', {
                orderId: result.orderId,
                error: status.payment_message || 'Payment failed',
              });
            } else if (pollCount < maxPolls - 1) {
              // Still pending - poll again
              pollCount++;
              pollPaymentStatus(pollDelays[pollCount]);
            } else {
              // Max polls reached - show manual check option
              Alert.alert(
                'Payment Pending',
                'Your payment is still being processed. UPI payments may take a few minutes. Would you like to check the status again?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Check Status',
                    onPress: async () => {
                      try {
                        const updatedStatus = await checkPaymentStatus(result.orderId);
                        if (updatedStatus.payment_status === 'SUCCESS') {
                          navigation.navigate('PaymentSuccess', {
                            orderId: result.orderId,
                            amount: paymentAmount,
                          });
                        } else {
                          navigation.navigate('PaymentFailed', {
                            orderId: result.orderId,
                            error: updatedStatus.payment_message || 'Payment not completed',
                          });
                        }
                      } catch (error: any) {
                        navigation.navigate('PaymentFailed', {
                          orderId: result.orderId,
                          error: error.message || 'Failed to check payment status',
                        });
                      }
                    },
                  },
                ]
              );
            }
          } catch (error: any) {
            // On error, still allow manual check
            if (pollCount < maxPolls - 1) {
              pollCount++;
              pollPaymentStatus(pollDelays[pollCount]);
            } else {
              navigation.navigate('PaymentFailed', {
                orderId: result.orderId,
                error: error.message || 'Failed to verify payment status',
              });
            }
          }
        }, delay);
      };

      // Start polling
      pollPaymentStatus(pollDelays[0]);

    } catch (error: any) {
      console.error('Payment error:', error);
      Alert.alert('Payment Error', error.message || 'Failed to process payment. Please try again.');
      navigation.navigate('PaymentFailed', {
        orderId: orderId || undefined,
        error: error.message || 'Payment processing failed',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>Test Payment</Text>
            <Text style={styles.subtitle}>
              Cashfree Payment Gateway (TEST MODE)
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Enter Amount (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter amount (e.g., 100)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              editable={!loading}
            />
            <Text style={styles.hint}>
              Minimum amount: ₹1
            </Text>
          </View>

          {orderId && (
            <View style={styles.orderInfo}>
              <Text style={styles.orderLabel}>Order ID:</Text>
              <Text style={styles.orderValue}>{orderId}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.payButton, loading && styles.payButtonDisabled]}
            onPress={handlePayNow}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.payButtonText}>Processing...</Text>
              </View>
            ) : (
              <Text style={styles.payButtonText}>Pay Now</Text>
            )}
          </TouchableOpacity>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Test Mode Instructions:</Text>
            <Text style={styles.infoText}>
              • Use test credentials from Cashfree Dashboard{'\n'}
              • Test card: 4111 1111 1111 1111{'\n'}
              • CVV: Any 3 digits{'\n'}
              • Expiry: Any future date{'\n'}
              • OTP: 123456{'\n'}
              • Check transactions in Cashfree Dashboard
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 15,
    fontSize: 18,
    backgroundColor: '#FAFAFA',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  orderInfo: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  orderLabel: {
    fontSize: 12,
    color: '#1976D2',
    fontWeight: '600',
    marginBottom: 4,
  },
  orderValue: {
    fontSize: 14,
    color: '#1976D2',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  payButton: {
    backgroundColor: '#1976D2',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  payButtonDisabled: {
    backgroundColor: '#90CAF9',
    shadowOpacity: 0.1,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E65100',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#E65100',
    lineHeight: 18,
  },
});

