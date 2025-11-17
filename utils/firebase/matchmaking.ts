import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { auth } from '../../firebaseConfig';
import { UserProfile, getUserProfile } from './firestore';

export interface MatchProfile extends UserProfile {
  uid: string;
  matchScore?: number; // Location-based match score
}

/**
 * Get opposite gender
 */
const getOppositeGender = (gender: string): string => {
  const genderMap: Record<string, string> = {
    Male: 'Female',
    Female: 'Male',
    Other: 'Other', // For 'Other', we can show all or same
  };
  return genderMap[gender] || 'Female';
};

/**
 * Calculate location match score
 * Higher score = better match
 * Same district = 3, Same state = 2, Different state = 1
 */
const calculateLocationScore = (
  userLocation: { state?: string; district?: string },
  matchLocation: { state?: string; district?: string }
): number => {
  if (!userLocation.state || !matchLocation.state) return 1;

  // Same district
  if (
    userLocation.district &&
    matchLocation.district &&
    userLocation.state === matchLocation.state &&
    userLocation.district === matchLocation.district
  ) {
    return 3;
  }

  // Same state
  if (userLocation.state === matchLocation.state) {
    return 2;
  }

  // Different state
  return 1;
};

/**
 * Calculate age from date of birth string
 */
const calculateAge = (dateOfBirth: string): number | null => {
  try {
    // Handle different date formats
    let birthDate: Date;
    
    if (dateOfBirth.includes('/')) {
      // Format: DD/MM/YYYY or MM/DD/YYYY
      const parts = dateOfBirth.split('/');
      if (parts.length === 3) {
        // Assume DD/MM/YYYY
        birthDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      } else {
        return null;
      }
    } else if (dateOfBirth.includes('-')) {
      // Format: YYYY-MM-DD
      birthDate = new Date(dateOfBirth);
    } else {
      return null;
    }

    if (isNaN(birthDate.getTime())) {
      return null;
    }

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  } catch (error) {
    console.error('Error calculating age:', error);
    return null;
  }
};

/**
 * Get matches based on user preferences
 * Filters by:
 * - Gender (opposite)
 * - Age range (user's preferences)
 * - Location (State, District)
 * Orders by nearest location first
 * Returns top 20 matches
 */
export const getMatches = async (): Promise<MatchProfile[]> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Get current user's profile
    const currentUserProfile = await getUserProfile(user.uid);
    if (!currentUserProfile) {
      throw new Error('User profile not found');
    }

    // Get user's preferences
    const userGender = currentUserProfile.gender || '';
    const userAge = currentUserProfile.age;
    const userLocation = currentUserProfile.location || {};
    const userPreferences = currentUserProfile.preferences || {};
    const ageMin = userPreferences.ageMin || 18;
    const ageMax = userPreferences.ageMax || 45;

    // Get opposite gender
    const targetGender = getOppositeGender(userGender);

    // Build Firestore query
    const usersRef = collection(db, 'users');
    
    // Start with gender filter
    let q = query(usersRef, where('gender', '==', targetGender));

    // Get all matching users (we'll filter age and location in code)
    const querySnapshot = await getDocs(q);
    const matches: MatchProfile[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data() as UserProfile;
      const matchUid = doc.id;

      // Skip current user
      if (matchUid === user.uid) return;

      // Calculate match age (from dateOfBirth if age not available)
      let matchAge = data.age;
      if (!matchAge && (data as any).dateOfBirth) {
        matchAge = calculateAge((data as any).dateOfBirth);
      }

      // Filter by age range
      if (matchAge) {
        if (matchAge < ageMin || matchAge > ageMax) {
          return; // Skip if age doesn't match preference
        }
      }

      // Filter by location (State and District)
      const matchLocation = data.location || {};
      
      // If user has location preferences, filter by state
      if (userLocation.state) {
        // Optionally filter by state (can be relaxed)
        // For now, we'll include all but prioritize by location score
      }

      // Calculate location match score
      const locationScore = calculateLocationScore(userLocation, matchLocation);

      // Add match with score
      matches.push({
        ...data,
        uid: matchUid,
        matchScore: locationScore,
      });
    });

    // Sort by location score (highest first), then by creation date (newest first)
    matches.sort((a, b) => {
      // First sort by location score
      const scoreDiff = (b.matchScore || 0) - (a.matchScore || 0);
      if (scoreDiff !== 0) return scoreDiff;

      // Then by creation date (newest first)
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

    // Return top 20 matches
    return matches.slice(0, 20);
  } catch (error: any) {
    console.error('Error getting matches:', error);
    throw new Error(error.message || 'Failed to get matches');
  }
};

/**
 * Get matches with additional filters
 */
export const getMatchesWithFilters = async (additionalFilters?: {
  state?: string;
  district?: string;
  ageMin?: number;
  ageMax?: number;
}): Promise<MatchProfile[]> => {
  try {
    const matches = await getMatches();

    // Apply additional filters if provided
    if (!additionalFilters) {
      return matches;
    }

    return matches.filter((match) => {
      // Filter by state
      if (additionalFilters.state && match.location?.state !== additionalFilters.state) {
        return false;
      }

      // Filter by district
      if (additionalFilters.district && match.location?.district !== additionalFilters.district) {
        return false;
      }

      // Filter by age range
      if (additionalFilters.ageMin && match.age && match.age < additionalFilters.ageMin) {
        return false;
      }
      if (additionalFilters.ageMax && match.age && match.age > additionalFilters.ageMax) {
        return false;
      }

      return true;
    });
  } catch (error: any) {
    console.error('Error getting matches with filters:', error);
    throw new Error(error.message || 'Failed to get matches');
  }
};

