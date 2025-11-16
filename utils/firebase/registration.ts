import { User } from 'firebase/auth';
import { saveUserProfile, UserProfile } from './firestore';
import { uploadUserPhotos } from './storage';

export interface RegistrationData {
  // Basic Details
  fullName: string;
  gender: string;
  dateOfBirth: string;
  motherTongue: string;
  religion: string;
  caste: string;
  height: string;
  maritalStatus: string;

  // Location
  state: string;
  district: string;
  city: string;

  // Preferences
  ageMin: number;
  ageMax: number;
  preferredCaste?: string;
  preferredMaritalStatus: string[];
  radius: number;

  // Photos
  photos: string[];

  // Bio
  bio?: string;
}

/**
 * Complete registration by saving all data to Firestore
 */
export async function completeRegistration(user: User, data: RegistrationData): Promise<void> {
  try {
    // Calculate age from date of birth
    const birthDate = new Date(data.dateOfBirth.split('/').reverse().join('-'));
    const age = new Date().getFullYear() - birthDate.getFullYear();

    // Upload photos to Firebase Storage
    let photoURLs: string[] = [];
    if (data.photos && data.photos.length > 0) {
      photoURLs = await uploadUserPhotos(data.photos, user.uid);
    }

    // Prepare user profile data
    const profileData: UserProfile = {
      name: data.fullName,
      age,
      gender: data.gender,
      caste: data.caste,
      location: {
        state: data.state,
        district: data.district,
        city: data.city,
      },
      language: data.motherTongue,
      photos: photoURLs,
      bio: data.bio,
      preferences: {
        ageMin: data.ageMin,
        ageMax: data.ageMax,
        preferredCaste: data.preferredCaste,
        preferredMaritalStatus: data.preferredMaritalStatus,
        radius: data.radius,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Save to Firestore
    await saveUserProfile(user.uid, profileData);
  } catch (error: any) {
    throw new Error(error.message || 'Failed to complete registration');
  }
}

