import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../../firebaseConfig';

export type DocumentType = 'aadhaar' | 'passport' | 'driving_license' | 'pan_card' | 'voter_id';

export type VerificationStatus = 'pending' | 'approved' | 'rejected';

export interface VerificationDocument {
  documentType: DocumentType;
  frontImageUrl: string;
  backImageUrl?: string;
  selfieUrl: string;
  uploadedAt: Date | any;
}

export interface VerificationRecord {
  userId: string;
  documentType: DocumentType;
  frontImageUrl: string;
  backImageUrl?: string;
  selfieUrl: string;
  adminStatus: VerificationStatus;
  adminNotes?: string;
  submittedAt: Date | any;
  reviewedAt?: Date | any;
  reviewedBy?: string;
}

/**
 * Upload verification document to Firebase Storage
 */
export const uploadVerificationDocument = async (
  uri: string,
  userId: string,
  documentType: DocumentType,
  fileType: 'front' | 'back' | 'selfie'
): Promise<string> => {
  try {
    // Read file as blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // Create storage reference: verification/{userId}/{documentType}_{fileType}.jpg
    const fileName = `verification/${userId}/${documentType}_${fileType}.jpg`;
    const storageRef = ref(storage, fileName);

    // Upload file
    await uploadBytes(storageRef, blob);

    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error: any) {
    console.error('Error uploading verification document:', error);
    throw new Error(error.message || 'Failed to upload verification document');
  }
};

/**
 * Submit verification documents for review
 */
export const submitVerification = async (
  documentType: DocumentType,
  frontImageUri: string,
  backImageUri: string | null,
  selfieUri: string
): Promise<void> => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    const userId = currentUser.uid;

    // Upload all documents to Firebase Storage
    const [frontImageUrl, backImageUrl, selfieUrl] = await Promise.all([
      uploadVerificationDocument(frontImageUri, userId, documentType, 'front'),
      backImageUri
        ? uploadVerificationDocument(backImageUri, userId, documentType, 'back')
        : Promise.resolve(undefined),
      uploadVerificationDocument(selfieUri, userId, documentType, 'selfie'),
    ]);

    // Create verification record in Firestore
    const verificationRef = doc(db, 'verification', userId);
    const verificationData: VerificationRecord = {
      userId,
      documentType,
      frontImageUrl,
      backImageUrl,
      selfieUrl,
      adminStatus: 'pending',
      submittedAt: serverTimestamp(),
    };

    await setDoc(verificationRef, verificationData, { merge: true });

    // Also update user profile to indicate verification is pending
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      verificationStatus: 'pending',
      updatedAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error('Error submitting verification:', error);
    throw new Error(error.message || 'Failed to submit verification');
  }
};

/**
 * Get verification record for current user
 */
export const getVerificationRecord = async (userId?: string): Promise<VerificationRecord | null> => {
  try {
    const currentUser = auth.currentUser;
    const targetUserId = userId || currentUser?.uid;

    if (!targetUserId) {
      throw new Error('User not authenticated');
    }

    const verificationRef = doc(db, 'verification', targetUserId);
    const verificationDoc = await getDoc(verificationRef);

    if (verificationDoc.exists()) {
      const data = verificationDoc.data();
      return {
        userId: verificationDoc.id,
        documentType: data.documentType,
        frontImageUrl: data.frontImageUrl,
        backImageUrl: data.backImageUrl,
        selfieUrl: data.selfieUrl,
        adminStatus: data.adminStatus,
        adminNotes: data.adminNotes,
        submittedAt: data.submittedAt?.toDate() || new Date(),
        reviewedAt: data.reviewedAt?.toDate(),
        reviewedBy: data.reviewedBy,
      } as VerificationRecord;
    }

    return null;
  } catch (error: any) {
    console.error('Error getting verification record:', error);
    throw new Error(error.message || 'Failed to get verification record');
  }
};

/**
 * Check if user is verified
 */
export const isUserVerified = async (userId?: string): Promise<boolean> => {
  try {
    const verification = await getVerificationRecord(userId);
    return verification?.adminStatus === 'approved';
  } catch (error) {
    console.error('Error checking verification status:', error);
    return false;
  }
};

/**
 * Subscribe to verification status changes (for admin or user)
 */
export const subscribeToVerification = (
  userId: string,
  callback: (verification: VerificationRecord | null) => void
): (() => void) => {
  const { onSnapshot } = require('firebase/firestore');
  try {
    const verificationRef = doc(db, 'verification', userId);
    const unsubscribe = onSnapshot(
      verificationRef,
      (snapshot: any) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          callback({
            userId: snapshot.id,
            documentType: data.documentType,
            frontImageUrl: data.frontImageUrl,
            backImageUrl: data.backImageUrl,
            selfieUrl: data.selfieUrl,
            adminStatus: data.adminStatus,
            adminNotes: data.adminNotes,
            submittedAt: data.submittedAt?.toDate() || new Date(),
            reviewedAt: data.reviewedAt?.toDate(),
            reviewedBy: data.reviewedBy,
          } as VerificationRecord);
        } else {
          callback(null);
        }
      },
      (error: any) => {
        console.error('Error listening to verification:', error);
        callback(null);
      }
    );

    return unsubscribe;
  } catch (error: any) {
    console.error('Error subscribing to verification:', error);
    throw new Error(error.message || 'Failed to subscribe to verification');
  }
};

/**
 * Get all pending verifications (admin only)
 */
export const getPendingVerifications = async (): Promise<VerificationRecord[]> => {
  try {
    const verificationsRef = collection(db, 'verification');
    const q = query(verificationsRef, where('adminStatus', '==', 'pending'));

    const querySnapshot = await getDocs(q);
    const verifications: VerificationRecord[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      verifications.push({
        userId: doc.id,
        documentType: data.documentType,
        frontImageUrl: data.frontImageUrl,
        backImageUrl: data.backImageUrl,
        selfieUrl: data.selfieUrl,
        adminStatus: data.adminStatus,
        adminNotes: data.adminNotes,
        submittedAt: data.submittedAt?.toDate() || new Date(),
        reviewedAt: data.reviewedAt?.toDate(),
        reviewedBy: data.reviewedBy,
      } as VerificationRecord);
    });

    return verifications;
  } catch (error: any) {
    console.error('Error getting pending verifications:', error);
    throw new Error(error.message || 'Failed to get pending verifications');
  }
};

