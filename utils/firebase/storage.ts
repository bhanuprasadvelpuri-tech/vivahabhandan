import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../../firebaseConfig';

/**
 * Upload user photo to Firebase Storage
 */
export async function uploadUserPhoto(uri: string, uid: string, photoIndex?: number): Promise<string> {
  try {
    // Read file as blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // Create storage reference
    const fileName = photoIndex !== undefined ? `photos/${uid}/photo_${photoIndex}.jpg` : `photos/${uid}/profile.jpg`;
    const storageRef = ref(storage, fileName);

    // Upload file
    await uploadBytes(storageRef, blob);

    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to upload photo');
  }
}

/**
 * Upload multiple photos
 */
export async function uploadUserPhotos(uris: string[], uid: string): Promise<string[]> {
  try {
    const uploadPromises = uris.map((uri, index) => uploadUserPhoto(uri, uid, index));
    const downloadURLs = await Promise.all(uploadPromises);
    return downloadURLs;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to upload photos');
  }
}

/**
 * Get photo URL from storage path
 */
export async function getPhotoURL(path: string): Promise<string> {
  try {
    const storageRef = ref(storage, path);
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to get photo URL');
  }
}

/**
 * Delete photo from storage
 */
export async function deletePhoto(path: string): Promise<void> {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch (error: any) {
    throw new Error(error.message || 'Failed to delete photo');
  }
}

/**
 * Upload verification document to Firebase Storage
 * @param uri - Local file URI
 * @param userId - User ID
 * @param documentType - Type of document (aadhaar, passport, etc.)
 * @param fileType - Type of file (front, back, selfie)
 */
export async function uploadVerificationDocument(
  uri: string,
  userId: string,
  documentType: string,
  fileType: 'front' | 'back' | 'selfie'
): Promise<string> {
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
    throw new Error(error.message || 'Failed to upload verification document');
  }
}

