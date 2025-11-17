import { doc, updateDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { auth } from '../../firebaseConfig';

export type PlanType = 'free' | 'silver' | 'gold';

export interface PremiumPlan {
  plan: PlanType;
  planExpiry: Date | null;
  planActivatedAt?: Date | null;
  planDuration?: number; // in days
}

export interface PlanDetails {
  name: string;
  price: number;
  duration: number; // in days
  features: string[];
}

// Plan configurations
export const PLAN_CONFIGS: Record<PlanType, PlanDetails> = {
  free: {
    name: 'Free',
    price: 0,
    duration: 0,
    features: ['Basic profile', 'Limited matches', 'Basic search'],
  },
  silver: {
    name: 'Silver',
    price: 499, // ₹499
    duration: 30, // 30 days
    features: ['Unlimited matches', 'Express interest', 'View contacts', '10 chats/day'],
  },
  gold: {
    name: 'Gold',
    price: 999, // ₹999
    duration: 30, // 30 days
    features: ['Unlimited matches', 'Express interest', 'View contacts', 'Unlimited chats', 'Priority support'],
  },
};

/**
 * Determine plan type based on payment amount
 */
export const getPlanFromAmount = (amount: number): PlanType => {
  if (amount >= PLAN_CONFIGS.gold.price) {
    return 'gold';
  } else if (amount >= PLAN_CONFIGS.silver.price) {
    return 'silver';
  }
  return 'free';
};

/**
 * Activate premium plan after successful payment
 * Updates Firestore: plan + planExpiry immediately
 */
export const activatePremiumPlan = async (
  planType: PlanType,
  duration?: number
): Promise<void> => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    const planDuration = duration || PLAN_CONFIGS[planType].duration;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + planDuration);

    const userRef = doc(db, 'users', currentUser.uid);
    await updateDoc(userRef, {
      plan: planType,
      planExpiry: expiryDate.toISOString(),
      planActivatedAt: serverTimestamp(),
      planDuration: planDuration,
      updatedAt: serverTimestamp(),
    });

    console.log(`✅ Premium plan activated: ${planType}, expires: ${expiryDate.toISOString()}`);
  } catch (error: any) {
    console.error('Error activating premium plan:', error);
    throw new Error(error.message || 'Failed to activate premium plan');
  }
};

/**
 * Get user's premium plan details
 */
export const getUserPlan = async (userId?: string): Promise<PremiumPlan | null> => {
  try {
    const currentUser = auth.currentUser;
    const targetUserId = userId || currentUser?.uid;

    if (!targetUserId) {
      throw new Error('User not authenticated');
    }

    const userRef = doc(db, 'users', targetUserId);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      const data = userDoc.data();
      const plan = (data.plan as PlanType) || 'free';
      const planExpiry = data.planExpiry ? new Date(data.planExpiry) : null;

      return {
        plan,
        planExpiry,
        planActivatedAt: data.planActivatedAt?.toDate() || null,
        planDuration: data.planDuration || 0,
      };
    }

    return {
      plan: 'free',
      planExpiry: null,
      planActivatedAt: null,
      planDuration: 0,
    };
  } catch (error: any) {
    console.error('Error getting user plan:', error);
    return {
      plan: 'free',
      planExpiry: null,
      planActivatedAt: null,
      planDuration: 0,
    };
  }
};

/**
 * Check if user has active premium plan
 * This is the main function to check premium status
 */
export const isPremiumActive = async (userId?: string): Promise<boolean> => {
  try {
    const userPlan = await getUserPlan(userId);
    if (!userPlan || userPlan.plan === 'free') {
      return false;
    }

    // Check if plan has expired
    if (userPlan.planExpiry) {
      const now = new Date();
      return userPlan.planExpiry > now;
    }

    return false;
  } catch (error) {
    console.error('Error checking premium status:', error);
    return false;
  }
};

/**
 * Check if user can perform premium action
 */
export const canPerformPremiumAction = async (
  action: 'view_contact' | 'express_interest' | 'send_message',
  userId?: string
): Promise<boolean> => {
  try {
    const isPremium = await isPremiumActive(userId);
    if (!isPremium) {
      return false;
    }

    const userPlan = await getUserPlan(userId);
    if (!userPlan || userPlan.plan === 'free') {
      return false;
    }

    // Gold plan has all features
    if (userPlan.plan === 'gold') {
      return true;
    }

    // Silver plan limitations
    if (userPlan.plan === 'silver') {
      if (action === 'send_message') {
        // Check daily chat limit for silver (10 chats/day)
        const chatCount = await getTodayChatCount(userId);
        return chatCount < 10;
      }
      return true; // Silver can view contacts and express interest
    }

    return false;
  } catch (error) {
    console.error('Error checking premium action:', error);
    return false;
  }
};

/**
 * Check if user can send messages (premium feature)
 */
export const canSendMessage = async (userId?: string): Promise<boolean> => {
  return canPerformPremiumAction('send_message', userId);
};

/**
 * Get today's chat count for user (for silver plan limit)
 */
const getTodayChatCount = async (userId?: string): Promise<number> => {
  try {
    const currentUser = auth.currentUser;
    const targetUserId = userId || currentUser?.uid;

    if (!targetUserId) {
      return 0;
    }

    // Get chats created today
    const { collection, query, where, getDocs, Timestamp } = require('firebase/firestore');
    const chatsRef = collection(db, 'chats');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTimestamp = Timestamp.fromDate(today);

    const q = query(
      chatsRef,
      where('members', 'array-contains', targetUserId)
      // Note: We'd need to add a createdAt field to chats to filter by date
      // For now, return 0 (no limit check)
    );

    // This is a simplified version - in production, track message count per day
    return 0;
  } catch (error) {
    console.error('Error getting chat count:', error);
    return 0;
  }
};

/**
 * Get remaining days in premium plan
 */
export const getRemainingDays = async (userId?: string): Promise<number> => {
  try {
    const userPlan = await getUserPlan(userId);
    if (!userPlan || !userPlan.planExpiry || userPlan.plan === 'free') {
      return 0;
    }

    const now = new Date();
    const expiry = userPlan.planExpiry;
    const diff = expiry.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    return Math.max(0, days);
  } catch (error) {
    console.error('Error getting remaining days:', error);
    return 0;
  }
};
