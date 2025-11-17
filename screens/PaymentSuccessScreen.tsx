import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { activatePremiumPlan, getPlanFromAmount, PLAN_CONFIGS, getUserPlan } from '../utils/firebase/premiumService';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { auth } from '../firebaseConfig';

type RootStackParamList = {
  PaymentSuccess: {
    orderId: string;
    amount: number;
    planType?: 'silver' | 'gold';
  };
  HomeScreen: undefined;
  TestPayment: undefined;
};

type PaymentSuccessRouteProp = RouteProp<RootStackParamList, 'PaymentSuccess'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'PaymentSuccess'>;

export default function PaymentSuccessScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<PaymentSuccessRouteProp>();
  const { orderId, amount, planType } = route.params;
  const [activating, setActivating] = useState(false);
  const [activated, setActivated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Activate premium plan immediately on payment success
    const activatePlan = async () => {
      const detectedPlan = getPlanFromAmount(amount);
      
      // Only activate if it's a premium plan (not free)
      if (detectedPlan !== 'free') {
        setActivating(true);
        try {
          // Step 1: Activate premium plan (updates Firestore: plan + planExpiry)
          await activatePremiumPlan(detectedPlan);
          
          // Step 2: Create payment record in Firestore
          const currentUser = auth.currentUser;
          if (currentUser) {
            await addDoc(collection(db, 'payments'), {
              userId: currentUser.uid,
              orderId: orderId,
              amount: amount,
              plan: detectedPlan,
              status: 'SUCCESS',
              createdAt: serverTimestamp(),
            });
          }
          
          // Step 3: Verify activation was successful
          const userPlan = await getUserPlan();
          if (userPlan && userPlan.plan === detectedPlan) {
            setActivated(true);
            console.log('✅ Premium plan activated successfully:', detectedPlan);
          } else {
            throw new Error('Plan activation verification failed');
          }
        } catch (err: any) {
          console.error('Error activating premium plan:', err);
          setError(err.message || 'Failed to activate premium plan');
          setActivating(false);
        }
      } else {
        // For free/test payments, still create payment record
        const currentUser = auth.currentUser;
        if (currentUser) {
          try {
            await addDoc(collection(db, 'payments'), {
              userId: currentUser.uid,
              orderId: orderId,
              amount: amount,
              plan: 'free',
              status: 'SUCCESS',
              createdAt: serverTimestamp(),
            });
          } catch (err) {
            console.error('Error creating payment record:', err);
          }
        }
        setActivated(true);
      }
    };

    activatePlan();
  }, [amount, orderId]);

  useEffect(() => {
    // Auto-navigate after activation completes
    if (activated && !activating) {
      const timer = setTimeout(() => {
        // Navigate to home screen where premium features will be immediately available
        navigation.navigate('HomeScreen');
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [activated, activating, navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.content}>
          {/* Success Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
          </View>

          {/* Success Message */}
          <Text style={styles.title}>Payment Successful!</Text>
          <Text style={styles.message}>
            Your payment has been processed successfully.
          </Text>

          {/* Premium Activation Status */}
          {activating && (
            <View style={styles.activationBox}>
              <ActivityIndicator size="small" color="#1976D2" />
              <Text style={styles.activationText}>Activating premium plan...</Text>
            </View>
          )}

          {activated && getPlanFromAmount(amount) !== 'free' && (
            <View style={styles.successBox}>
              <Text style={styles.successText}>
                ✨ {PLAN_CONFIGS[getPlanFromAmount(amount)].name} Plan Activated!
              </Text>
              <Text style={styles.successSubtext}>
                Your premium features are now unlocked and ready to use
              </Text>
              <View style={styles.featuresList}>
                {PLAN_CONFIGS[getPlanFromAmount(amount)].features.map((feature, index) => (
                  <Text key={index} style={styles.featureItem}>
                    ✓ {feature}
                  </Text>
                ))}
              </View>
            </View>
          )}

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
              <Text style={styles.errorSubtext}>
                Please contact support if this issue persists
              </Text>
            </View>
          )}

          {/* Payment Details */}
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Order ID:</Text>
              <Text style={styles.detailValue}>{orderId}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Amount Paid:</Text>
              <Text style={styles.detailValue}>₹{amount.toFixed(2)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status:</Text>
              <Text style={[styles.detailValue, styles.successStatus]}>
                Completed
              </Text>
            </View>
            {activated && getPlanFromAmount(amount) !== 'free' && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Plan:</Text>
                <Text style={[styles.detailValue, styles.planValue]}>
                  {PLAN_CONFIGS[getPlanFromAmount(amount)].name} Active
                </Text>
              </View>
            )}
          </View>

          {/* Info Message */}
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              You can view this transaction in your Cashfree Dashboard under
              Transactions (Test Mode).
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate('HomeScreen')}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Go to Home</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('TestPayment')}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>Make Another Payment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 30,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  checkmark: {
    fontSize: 60,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#1A1A1A',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  successStatus: {
    color: '#4CAF50',
    fontWeight: '700',
  },
  infoBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 30,
    width: '100%',
  },
  infoText: {
    fontSize: 12,
    color: '#2E7D32',
    textAlign: 'center',
    lineHeight: 18,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#1976D2',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  secondaryButtonText: {
    color: '#1976D2',
    fontSize: 16,
    fontWeight: '600',
  },
  activationBox: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  activationText: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '600',
  },
  successBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    width: '100%',
  },
  successText: {
    fontSize: 16,
    color: '#2E7D32',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  successSubtext: {
    fontSize: 12,
    color: '#2E7D32',
    textAlign: 'center',
  },
  errorBox: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    width: '100%',
  },
  errorText: {
    fontSize: 14,
    color: '#C62828',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  errorSubtext: {
    fontSize: 12,
    color: '#C62828',
    textAlign: 'center',
  },
  featuresList: {
    marginTop: 12,
    alignItems: 'flex-start',
  },
  featureItem: {
    fontSize: 13,
    color: '#2E7D32',
    marginBottom: 6,
    paddingLeft: 8,
  },
  planValue: {
    color: '#2E7D32',
    fontWeight: '700',
  },
});

