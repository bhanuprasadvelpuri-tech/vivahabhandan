import { auth, db } from '../../firebaseConfig';
import {
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Platform } from 'react-native';

// For Expo, we use the web-based reCAPTCHA verifier
let recaptchaVerifier: RecaptchaVerifier | null = null;
let confirmationResult: ConfirmationResult | null = null;

/**
 * Initialize reCAPTCHA verifier for Expo
 * Note: In Expo, we use a web-based approach
 * IMPORTANT: This requires a container element ID in web environment
 * For React Native/Expo, we'll create a hidden container
 */
export const initializeRecaptcha = async (containerId: string = 'recaptcha-container'): Promise<RecaptchaVerifier> => {
  try {
    // Check if we're in a web environment
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      // Create container if it doesn't exist
      if (!document.getElementById(containerId)) {
        const container = document.createElement('div');
        container.id = containerId;
        container.style.display = 'none';
        document.body.appendChild(container);
      }

      recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
        size: 'invisible',
        callback: () => {
          console.log('reCAPTCHA verified');
        },
        'expired-callback': () => {
          console.log('reCAPTCHA expired');
        },
      });
    } else {
      // For React Native/Expo, use invisible reCAPTCHA
      // Note: This requires proper Firebase configuration and may need a WebView
      // For now, we'll use a simplified approach that works with Expo
      recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
        size: 'invisible',
        callback: () => {
          console.log('reCAPTCHA verified');
        },
      } as any);
    }

    return recaptchaVerifier;
  } catch (error) {
    console.error('Error initializing reCAPTCHA:', error);
    throw error;
  }
};

/**
 * Send OTP to phone number
 * @param phoneNumber - Phone number in E.164 format (e.g., +919876543210)
 */
export const sendOTP = async (phoneNumber: string): Promise<ConfirmationResult> => {
  try {
    // Format phone number to E.164 format if not already
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;

    // Initialize reCAPTCHA if not already initialized
    if (!recaptchaVerifier) {
      await initializeRecaptcha();
    }

    if (!recaptchaVerifier) {
      throw new Error('Failed to initialize reCAPTCHA verifier');
    }

    // Send OTP using Firebase with reCAPTCHA verifier
    confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier);
    
    return confirmationResult;
  } catch (error: any) {
    console.error('Error sending OTP:', error);
    
    // Handle specific Firebase errors
    if (error.code === 'auth/invalid-phone-number') {
      throw new Error('Invalid phone number format');
    } else if (error.code === 'auth/too-many-requests') {
      throw new Error('Too many requests. Please try again later.');
    } else if (error.code === 'auth/quota-exceeded') {
      throw new Error('SMS quota exceeded. Please try again later.');
    } else if (error.code === 'auth/missing-recaptcha-token') {
      throw new Error('reCAPTCHA verification failed. Please try again.');
    }
    
    throw new Error(error.message || 'Failed to send OTP. Please try again.');
  }
};

/**
 * Verify OTP code
 * @param code - 6-digit OTP code
 */
export const verifyOTP = async (code: string): Promise<void> => {
  try {
    if (!confirmationResult) {
      throw new Error('No OTP session found. Please request OTP again.');
    }

    // Verify the OTP
    const result = await confirmationResult.confirm(code);
    
    // User is now signed in
    console.log('OTP verified successfully:', result.user.uid);
    
    return;
  } catch (error: any) {
    console.error('Error verifying OTP:', error);
    
    if (error.code === 'auth/invalid-verification-code') {
      throw new Error('Invalid OTP code. Please try again.');
    } else if (error.code === 'auth/code-expired') {
      throw new Error('OTP code has expired. Please request a new one.');
    } else if (error.code === 'auth/session-expired') {
      throw new Error('Session expired. Please request OTP again.');
    }
    
    throw new Error('Failed to verify OTP. Please try again.');
  }
};

/**
 * Store user profile in Firestore
 * @param userId - Firebase Auth UID
 * @param userData - User profile data
 */
export const storeUserProfile = async (
  userId: string,
  userData: {
    phoneNumber: string;
    fullName?: string;
    gender?: string;
    dateOfBirth?: string;
    email?: string;
    createdAt?: Date;
  }
): Promise<void> => {
  try {
    const userRef = doc(db, 'users', userId);
    
    // Check if user already exists
    const userDoc = await getDoc(userRef);
    
    const profileData = {
      ...userData,
      uid: userId,
      phoneNumber: userData.phoneNumber,
      updatedAt: new Date(),
      ...(userDoc.exists() ? {} : { createdAt: new Date() }),
    };

    await setDoc(userRef, profileData, { merge: true });
    console.log('User profile stored successfully:', userId);
  } catch (error) {
    console.error('Error storing user profile:', error);
    throw new Error('Failed to store user profile');
  }
};

/**
 * Get current user's profile from Firestore
 */
export const getCurrentUserProfile = async () => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return null;
    }

    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    }

    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

/**
 * Sign out current user
 */
export const signOut = async (): Promise<void> => {
  try {
    await auth.signOut();
    confirmationResult = null;
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

