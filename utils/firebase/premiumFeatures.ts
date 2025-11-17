import { canPerformPremiumAction, isPremiumActive, getUserPlan } from './premiumService';
import { auth } from '../../firebaseConfig';

/**
 * Check if user can view contact details
 */
export const canViewContact = async (userId?: string): Promise<boolean> => {
  return canPerformPremiumAction('view_contact', userId);
};

/**
 * Check if user can express interest
 */
export const canExpressInterest = async (userId?: string): Promise<boolean> => {
  return canPerformPremiumAction('express_interest', userId);
};

/**
 * Check if user can send message (with chat limit check)
 */
export const canSendMessage = async (userId?: string): Promise<boolean> => {
  return canPerformPremiumAction('send_message', userId);
};

/**
 * Get premium feature status for user
 */
export const getPremiumFeatures = async (userId?: string) => {
  const currentUser = auth.currentUser;
  const targetUserId = userId || currentUser?.uid;

  if (!targetUserId) {
    return {
      isPremium: false,
      plan: 'free' as const,
      canViewContact: false,
      canExpressInterest: false,
      canSendMessage: false,
      remainingDays: 0,
    };
  }

  const [isPremium, userPlan] = await Promise.all([
    isPremiumActive(targetUserId),
    getUserPlan(targetUserId),
  ]);

  const plan = userPlan?.plan || 'free';

  return {
    isPremium: isPremium && plan !== 'free',
    plan,
    canViewContact: await canViewContact(targetUserId),
    canExpressInterest: await canExpressInterest(targetUserId),
    canSendMessage: await canSendMessage(targetUserId),
    remainingDays: userPlan?.planExpiry
      ? Math.ceil((userPlan.planExpiry.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
      : 0,
  };
};

/**
 * Show premium upgrade prompt
 */
export const showPremiumUpgradePrompt = (
  feature: string,
  onUpgrade?: () => void
): void => {
  const { Alert } = require('react-native');
  
  Alert.alert(
    'Premium Feature',
    `${feature} is a premium feature. Upgrade to Silver or Gold plan to unlock this feature.`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'View Plans',
        onPress: onUpgrade,
      },
    ]
  );
};

