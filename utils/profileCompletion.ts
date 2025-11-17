import { UserProfile } from './firebase/firestore';

export interface ProfileCompletion {
  percentage: number;
  completedFields: string[];
  missingFields: string[];
  breakdown: {
    basicInfo: { completed: boolean; fields: string[] };
    location: { completed: boolean; fields: string[] };
    preferences: { completed: boolean; fields: string[] };
    profilePhoto: { completed: boolean };
    verification: { completed: boolean };
  };
}

/**
 * Calculate profile completion percentage
 * Checks: Basic info, Location, Preferences, Profile Photo, Verification
 */
export const calculateProfileCompletion = (profile: UserProfile | null): ProfileCompletion => {
  if (!profile) {
    return {
      percentage: 0,
      completedFields: [],
      missingFields: ['Basic Info', 'Location', 'Preferences', 'Profile Photo', 'Verification'],
      breakdown: {
        basicInfo: { completed: false, fields: [] },
        location: { completed: false, fields: [] },
        preferences: { completed: false, fields: [] },
        profilePhoto: { completed: false },
        verification: { completed: false },
      },
    };
  }

  const completedFields: string[] = [];
  const missingFields: string[] = [];

  // 1. Basic Info (20% weight)
  const basicInfoFields: string[] = [];
  if (profile.name) {
    basicInfoFields.push('name');
    completedFields.push('Name');
  } else {
    missingFields.push('Name');
  }

  if (profile.gender) {
    basicInfoFields.push('gender');
    completedFields.push('Gender');
  } else {
    missingFields.push('Gender');
  }

  if (profile.age || (profile as any).dateOfBirth) {
    basicInfoFields.push('age/dateOfBirth');
    completedFields.push('Date of Birth');
  } else {
    missingFields.push('Date of Birth');
  }

  if ((profile as any).maritalStatus) {
    basicInfoFields.push('maritalStatus');
    completedFields.push('Marital Status');
  } else {
    missingFields.push('Marital Status');
  }

  if ((profile as any).height) {
    basicInfoFields.push('height');
    completedFields.push('Height');
  } else {
    missingFields.push('Height');
  }

  const basicInfoCompleted = basicInfoFields.length >= 3; // At least 3 out of 5 fields

  // 2. Location (20% weight)
  const locationFields: string[] = [];
  if (profile.location?.state) {
    locationFields.push('state');
    completedFields.push('State');
  } else {
    missingFields.push('State');
  }

  if (profile.location?.district) {
    locationFields.push('district');
    completedFields.push('District');
  } else {
    missingFields.push('District');
  }

  if (profile.location?.city) {
    locationFields.push('city');
    completedFields.push('City');
  } else {
    missingFields.push('City');
  }

  const locationCompleted = locationFields.length >= 2; // At least state and district

  // 3. Preferences (20% weight)
  const preferencesFields: string[] = [];
  if (profile.preferences?.ageMin && profile.preferences?.ageMax) {
    preferencesFields.push('ageRange');
    completedFields.push('Age Range');
  } else {
    missingFields.push('Age Range');
  }

  if ((profile as any).preferredReligion || profile.preferences?.preferredCaste) {
    preferencesFields.push('religion/caste');
    completedFields.push('Religion/Caste Preference');
  } else {
    missingFields.push('Religion/Caste Preference');
  }

  if ((profile as any).preferredEducation) {
    preferencesFields.push('education');
    completedFields.push('Education Preference');
  } else {
    missingFields.push('Education Preference');
  }

  const preferencesCompleted = preferencesFields.length >= 2; // At least age range and one preference

  // 4. Profile Photo (20% weight)
  const profilePhotoCompleted = !!(profile.photos && profile.photos.length > 0);
  if (profilePhotoCompleted) {
    completedFields.push('Profile Photo');
  } else {
    missingFields.push('Profile Photo');
  }

  // 5. Verification (20% weight)
  // Check if user has verification status from Firestore verification collection
  const verificationStatus = (profile as any).verificationStatus;
  const isVerified = (profile as any).isVerified;
  const verificationCompleted =
    isVerified === true || verificationStatus === 'approved' || verificationStatus === 'verified';
  if (verificationCompleted) {
    completedFields.push('Verification');
  } else {
    missingFields.push('Verification');
  }

  // Calculate percentage (each section is 20%)
  let percentage = 0;
  if (basicInfoCompleted) percentage += 20;
  if (locationCompleted) percentage += 20;
  if (preferencesCompleted) percentage += 20;
  if (profilePhotoCompleted) percentage += 20;
  if (verificationCompleted) percentage += 20;

  return {
    percentage,
    completedFields,
    missingFields,
    breakdown: {
      basicInfo: {
        completed: basicInfoCompleted,
        fields: basicInfoFields,
      },
      location: {
        completed: locationCompleted,
        fields: locationFields,
      },
      preferences: {
        completed: preferencesCompleted,
        fields: preferencesFields,
      },
      profilePhoto: {
        completed: profilePhotoCompleted,
      },
      verification: {
        completed: verificationCompleted,
      },
    },
  };
};

